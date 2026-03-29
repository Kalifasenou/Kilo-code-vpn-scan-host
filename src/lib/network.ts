import { lookup } from "dns/promises";
import { connect } from "net";
import type {
  HostResult,
  ScanConfig,
  SNI_CANDIDATES,
} from "./types";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function resolveHost(host: string): Promise<string> {
  try {
    const result = await lookup(host);
    return result.address;
  } catch {
    return host;
  }
}

export function checkPort(
  host: string,
  port: number,
  timeout: number = 5000
): Promise<{ open: boolean; latency: number }> {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = connect({ host, port, timeout });

    socket.on("connect", () => {
      const latency = Date.now() - start;
      socket.destroy();
      resolve({ open: true, latency });
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve({ open: false, latency: timeout });
    });

    socket.on("error", () => {
      socket.destroy();
      resolve({ open: false, latency: Date.now() - start });
    });
  });
}

export async function checkHTTPStatus(
  host: string,
  port: number,
  useSSL: boolean
): Promise<{ status: number; headers: Record<string, string>; contentType: string }> {
  try {
    const protocol = useSSL ? "https" : "http";
    const url = `${protocol}://${host}:${port}/`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      redirect: "manual",
    });

    clearTimeout(timeout);

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      status: response.status,
      headers,
      contentType: response.headers.get("content-type") || "unknown",
    };
  } catch {
    return { status: 0, headers: {}, contentType: "unknown" };
  }
}

export async function checkSNI(
  sni: string,
  host: string,
  port: number
): Promise<boolean> {
  try {
    const { default: tls } = await import("tls");
    return new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(false), 5000);
      const socket = tls.connect(
        {
          host,
          port,
          servername: sni,
          rejectUnauthorized: false,
        },
        () => {
          clearTimeout(timeout);
          socket.destroy();
          resolve(true);
        }
      );
      socket.on("error", () => {
        clearTimeout(timeout);
        resolve(false);
      });
    });
  } catch {
    return false;
  }
}

export async function scanSingleHost(
  host: string,
  port: number,
  timeout: number = 5000
): Promise<HostResult> {
  const id = generateId();
  const ip = await resolveHost(host);
  const { open, latency } = await checkPort(host, port, timeout);

  if (!open) {
    return {
      id,
      host,
      ip,
      port,
      status: "closed",
      latency,
      ssl: false,
      sni: "",
      responseHeaders: {},
      timestamp: Date.now(),
    };
  }

  const useSSL = port === 443 || port === 8443;
  const httpResult = await checkHTTPStatus(host, port, useSSL);

  let sni = "";
  if (useSSL) {
    for (const candidate of [
      "www.google.com",
      "www.cloudflare.com",
      "www.microsoft.com",
    ] as const) {
      const valid = await checkSNI(candidate, host, port);
      if (valid) {
        sni = candidate;
        break;
      }
    }
  }

  return {
    id,
    host,
    ip,
    port,
    status: "open",
    latency,
    ssl: useSSL,
    sni,
    responseHeaders: httpResult.headers,
    httpStatus: httpResult.status,
    contentType: httpResult.contentType,
    timestamp: Date.now(),
  };
}

export async function scanMultipleHosts(
  config: ScanConfig,
  onProgress?: (progress: number, total: number) => void
): Promise<HostResult[]> {
  const results: HostResult[] = [];
  const tasks: { host: string; port: number }[] = [];

  for (const target of config.targets) {
    for (const port of config.ports) {
      tasks.push({ host: target, port });
    }
  }

  const total = tasks.length;
  let completed = 0;

  const chunks: typeof tasks[] = [];
  for (let i = 0; i < tasks.length; i += config.concurrency) {
    chunks.push(tasks.slice(i, i + config.concurrency));
  }

  for (const chunk of chunks) {
    const chunkResults = await Promise.all(
      chunk.map(async ({ host, port }) => {
        const result = await scanSingleHost(host, port, config.timeout);
        completed++;
        onProgress?.(completed, total);
        return result;
      })
    );
    results.push(...chunkResults);
  }

  return results.filter((r) => r.status === "open");
}

export async function probeKnownHosts(): Promise<string[]> {
  const knownHosts = [
    "www.google.com",
    "www.cloudflare.com",
    "www.microsoft.com",
    "www.apple.com",
    "www.amazon.com",
    "www.github.com",
    "www.wikipedia.org",
    "www.office.com",
    "www.live.com",
    "www.yahoo.com",
    "www.bing.com",
    "www.zoom.us",
    "www.netflix.com",
    "www.reddit.com",
    "www.stackoverflow.com",
    "www.linkedin.com",
    "www.twitter.com",
    "www.instagram.com",
    "www.whatsapp.com",
    "www.telegram.org",
  ];

  const reachable: string[] = [];
  const checks = knownHosts.map(async (host) => {
    const { open } = await checkPort(host, 443, 3000);
    if (open) reachable.push(host);
  });

  await Promise.allSettled(checks);
  return reachable;
}

export function classifyHost(host: HostResult): string[] {
  const tags: string[] = [];

  if (host.ssl) tags.push("ssl");
  if (host.sni) tags.push("sni-compatible");
  if (host.httpStatus && host.httpStatus >= 200 && host.httpStatus < 400)
    tags.push("http-ok");
  if (host.httpStatus && host.httpStatus >= 300 && host.httpStatus < 400)
    tags.push("redirect");
  if (host.httpStatus === 403) tags.push("forbidden");
  if (host.httpStatus === 407) tags.push("proxy-auth");
  if (host.latency < 100) tags.push("fast");
  else if (host.latency < 300) tags.push("medium");
  else tags.push("slow");
  if (host.contentType?.includes("text/html")) tags.push("web");
  if (host.contentType?.includes("application/json")) tags.push("api");
  if (host.responseHeaders["server"]?.includes("cloudflare"))
    tags.push("cloudflare");
  if (host.responseHeaders["server"]?.includes("nginx")) tags.push("nginx");
  if (host.responseHeaders["server"]?.includes("apache")) tags.push("apache");

  return tags;
}
