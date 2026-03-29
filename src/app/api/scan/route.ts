import { NextRequest, NextResponse } from "next/server";
import { scanMultipleHosts, probeKnownHosts, checkPort, resolveHost } from "@/lib/network";
import type { ScanConfig } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      targets,
      ports = [80, 443, 8080, 8443, 3128, 8888, 8000],
      timeout = 5000,
      concurrency = 10,
      checkSSL = true,
      checkSNI = true,
    } = body;

    let finalTargets: string[] = targets || [];

    if (!finalTargets.length) {
      finalTargets = await probeKnownHosts();
    }

    const scanConfig: ScanConfig = {
      targets: finalTargets,
      ports,
      timeout,
      concurrency,
      dnsServers: ["8.8.8.8", "1.1.1.1"],
      checkSSL,
      checkSNI,
    };

    const hosts = await scanMultipleHosts(scanConfig);

    return NextResponse.json({
      success: true,
      scanId: `scan-${Date.now()}`,
      totalTargets: finalTargets.length,
      openHosts: hosts.length,
      hosts,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Scan failed",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    if (action === "probe") {
      const hosts = await probeKnownHosts();
      return NextResponse.json({ success: true, hosts });
    }

    if (action === "check") {
      const host = url.searchParams.get("host");
      const port = parseInt(url.searchParams.get("port") || "443");
      if (!host) {
        return NextResponse.json(
          { error: "host parameter required" },
          { status: 400 }
        );
      }
      const ip = await resolveHost(host);
      const { open, latency } = await checkPort(host, port);
      return NextResponse.json({ success: true, host, ip, port, open, latency });
    }

    return NextResponse.json(
      { error: "Unknown action. Use ?action=probe or ?action=check" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Action failed",
      },
      { status: 500 }
    );
  }
}
