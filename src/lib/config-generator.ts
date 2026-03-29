import type {
  HostResult,
  TunnelConfig,
  TunnelType,
  TunnelMethod,
} from "./types";
import { PAYLOAD_TEMPLATES } from "./types";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function buildPayload(
  template: string,
  host: string,
  port: number,
  sni?: string
): string {
  return template
    .replace(/\[crlf\]/g, "\r\n")
    .replace(/\[host_port\]/g, `${host}:${port}`)
    .replace(/\[host\]/g, host)
    .replace(/\[real_host\]/g, sni || host)
    .replace(/\[port\]/g, String(port))
    .replace(
      /\[ws_key\]/g,
      Buffer.from(Math.random().toString(36).substring(2, 16)).toString(
        "base64"
      )
    )
    .replace(/\[auth\]/g, Buffer.from("user:pass").toString("base64"));
}

function generateHTTPInjectorConfig(
  host: HostResult,
  method: TunnelMethod
): TunnelConfig {
  const payload = host.ssl
    ? buildPayload(PAYLOAD_TEMPLATES.httpCustom, host.host, host.port, host.sni)
    : buildPayload(PAYLOAD_TEMPLATES.httpGet, host.host, host.port);

  const config: Record<string, string | number | boolean> = {
    version: "5.9.0",
    server: host.ip,
    serverPort: host.port,
    method: method,
    ssl: host.ssl,
    sni: host.sni || host.host,
    payload: payload,
    dns: "8.8.8.8",
    udpdns: true,
    rootMode: "vpn",
    sshEnable: false,
    proxyIP: "",
    proxyPort: 0,
    exclude: "10.0.0.0/8,172.16.0.0/12,192.168.0.0/16",
    mux: false,
    muxConn: 8,
    muxBytes: 0,
    obfs: false,
    obfsParam: "",
    cloak: false,
    cloakHost: "",
    cloakPort: 443,
    cloakBrowser: "chrome",
  };

  const exportString = JSON.stringify(
    {
      name: `AutoGen-${host.host}-${Date.now()}`,
      ...config,
    },
    null,
    2
  );

  return {
    id: generateId(),
    tunnelType: "http-injector",
    method,
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload,
    ssl: host.ssl,
    config,
    exportString,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateHATunnelConfig(
  host: HostResult,
  method: TunnelMethod
): TunnelConfig {
  const payload = host.ssl
    ? buildPayload(
        PAYLOAD_TEMPLATES.httpRealHost,
        host.host,
        host.port,
        host.sni
      )
    : buildPayload(PAYLOAD_TEMPLATES.httpConnect, host.host, host.port);

  const config: Record<string, string | number | boolean> = {
    version: "1.0.0",
    server: host.ip,
    port: host.port,
    sni: host.sni || host.host,
    payload: payload,
    connectionType: host.ssl ? "SSL" : "TCP",
    dns: "8.8.8.8",
    method: method,
    listenPort: 7300,
    autoReconnect: true,
    udpSupport: false,
    compression: false,
  };

  const exportString = `# HA Tunnel Plus Config
# Auto Generated - ${new Date().toISOString()}
Server: ${host.ip}
Port: ${host.port}
SNI: ${host.sni || host.host}
Connection Type: ${host.ssl ? "SSL" : "TCP"}
Payload:
${payload}
`;

  return {
    id: generateId(),
    tunnelType: "ha-tunnel",
    method,
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload,
    ssl: host.ssl,
    config,
    exportString,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateV2RayConfig(host: HostResult): TunnelConfig {
  const config: Record<string, string | number | boolean> = {
    protocol: "vmess",
    address: host.ip,
    port: host.port,
    id: crypto.randomUUID(),
    alterId: 0,
    security: host.ssl ? "tls" : "auto",
    network: "ws",
    host: host.sni || host.host,
    path: "/",
    tls: host.ssl,
    sni: host.sni || host.host,
  };

  const v2rayJson = {
    inbounds: [
      {
        port: 1080,
        listen: "127.0.0.1",
        protocol: "socks",
        settings: { udp: true },
      },
    ],
    outbounds: [
      {
        protocol: "vmess",
        settings: {
          vnext: [
            {
              address: host.ip,
              port: host.port,
              users: [
                {
                  id: config.id,
                  alterId: 0,
                  security: "auto",
                },
              ],
            },
          ],
        },
        streamSettings: {
          network: "ws",
          security: host.ssl ? "tls" : "none",
          tlsSettings: host.ssl
            ? { serverName: host.sni || host.host }
            : undefined,
          wsSettings: { path: "/", headers: { Host: host.sni || host.host } },
        },
      },
    ],
  };

  return {
    id: generateId(),
    tunnelType: "v2ray",
    method: host.ssl ? "ssl-sni" : "websocket",
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload: "",
    ssl: host.ssl,
    config,
    exportString: JSON.stringify(v2rayJson, null, 2),
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateSSHConfig(host: HostResult): TunnelConfig {
  const config: Record<string, string | number | boolean> = {
    sshHost: host.ip,
    sshPort: 22,
    proxyHost: host.host,
    proxyPort: host.port,
    sni: host.sni || host.host,
    ssl: host.ssl,
    dynamicForward: "1080",
    localForward: "8080:localhost:80",
  };

  const sshCommand = `ssh -D 1080 -L 8080:localhost:80 -p 22 user@${host.ip}`;

  return {
    id: generateId(),
    tunnelType: "ssh",
    method: host.ssl ? "direct-ssl" : "direct-http",
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload: "",
    ssl: host.ssl,
    config,
    exportString: `# SSH Tunnel Config
# Generated: ${new Date().toISOString()}

# Dynamic Port Forwarding (SOCKS5)
${sshCommand}

# With SSL/SNI wrapping
ssh -o ProxyCommand="openssl s_client -connect ${host.ip}:${host.port} -servername ${host.sni || host.host} -quiet" -D 1080 user@${host.ip}
`,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateSlowDNSConfig(host: HostResult): TunnelConfig {
  const config: Record<string, string | number | boolean> = {
    dnsServer: host.ip,
    dnsPort: 53,
    secretKey: Buffer.from(Math.random().toString(36).substring(2, 34)).toString(
      "base64"
    ),
    publicKey: Buffer.from(Math.random().toString(36).substring(2, 34)).toString(
      "base64"
    ),
    listenPort: 5353,
    mode: "udp",
  };

  return {
    id: generateId(),
    tunnelType: "slowdns",
    method: "dns-over-http",
    host: host.host,
    port: 53,
    sni: "",
    payload: "",
    ssl: false,
    config,
    exportString: `# SlowDNS Config
# Generated: ${new Date().toISOString()}
NS: ${host.ip}
DNS Port: 53
Listen: 127.0.0.1:5353
Secret Key: ${config.secretKey}
Public Key: ${config.publicKey}
`,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateShadowsocksConfig(host: HostResult): TunnelConfig {
  const password = Math.random().toString(36).substring(2, 18);
  const method = "chacha20-ietf-poly1305";

  const ssUrl = `ss://${Buffer.from(`${method}:${password}`).toString("base64")}@${host.ip}:${host.port}#${encodeURIComponent(`AutoGen-${host.host}`)}`;

  return {
    id: generateId(),
    tunnelType: "shadowsocks",
    method: host.ssl ? "ssl-sni" : "tcp-custom",
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload: "",
    ssl: host.ssl,
    config: {
      server: host.ip,
      server_port: host.port,
      password,
      method,
      plugin: host.ssl ? "v2ray-plugin" : "",
      plugin_opts: host.ssl
        ? `tls;host=${host.sni || host.host}`
        : "",
    },
    exportString: ssUrl,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

function generateTrojanConfig(host: HostResult): TunnelConfig {
  const password = Math.random().toString(36).substring(2, 18);
  const trojanUrl = `trojan://${password}@${host.ip}:${host.port}?sni=${host.sni || host.host}&type=ws#${encodeURIComponent(`AutoGen-${host.host}`)}`;

  const trojanJson = {
    run_type: "client",
    local_addr: "127.0.0.1",
    local_port: 1080,
    remote_addr: host.ip,
    remote_port: host.port,
    password: [password],
    ssl: {
      verify: false,
      sni: host.sni || host.host,
    },
    websocket: {
      enabled: true,
      path: "/",
      host: host.sni || host.host,
    },
  };

  return {
    id: generateId(),
    tunnelType: "trojan",
    method: host.ssl ? "ssl-sni" : "websocket",
    host: host.host,
    port: host.port,
    sni: host.sni || host.host,
    payload: "",
    ssl: host.ssl,
    config: trojanJson,
    exportString: `${trojanUrl}\n\n${JSON.stringify(trojanJson, null, 2)}`,
    createdAt: Date.now(),
    testedByAI: false,
  };
}

export function generateConfigs(
  host: HostResult,
  tunnelTypes?: TunnelType[]
): TunnelConfig[] {
  const types = tunnelTypes || [
    "http-injector",
    "ha-tunnel",
    "v2ray",
    "trojan",
    "shadowsocks",
    "ssh",
    "slowdns",
  ];

  const configs: TunnelConfig[] = [];

  for (const type of types) {
    try {
      switch (type) {
        case "http-injector":
          configs.push(
            generateHTTPInjectorConfig(
              host,
              host.ssl ? "ssl-sni" : "payload-injection"
            )
          );
          break;
        case "ha-tunnel":
          configs.push(
            generateHATunnelConfig(
              host,
              host.ssl ? "ssl-sni" : "payload-injection"
            )
          );
          break;
        case "v2ray":
          configs.push(generateV2RayConfig(host));
          break;
        case "trojan":
          configs.push(generateTrojanConfig(host));
          break;
        case "shadowsocks":
          configs.push(generateShadowsocksConfig(host));
          break;
        case "ssh":
          configs.push(generateSSHConfig(host));
          break;
        case "slowdns":
          configs.push(generateSlowDNSConfig(host));
          break;
      }
    } catch {
      // Skip failed config generation
    }
  }

  return configs;
}

export function generateAllConfigs(hosts: HostResult[]): TunnelConfig[] {
  const allConfigs: TunnelConfig[] = [];
  for (const host of hosts) {
    allConfigs.push(...generateConfigs(host));
  }
  return allConfigs;
}

export const TUNNEL_TYPE_LABELS: Record<TunnelType, string> = {
  "http-injector": "HTTP Injector",
  "ha-tunnel": "HA Tunnel Plus",
  naptan: "NapsternetV",
  slowdns: "SlowDNS",
  wireguard: "WireGuard",
  openvpn: "OpenVPN",
  ssh: "SSH Tunnel",
  v2ray: "V2Ray / V2RayNG",
  trojan: "Trojan",
  shadowsocks: "Shadowsocks",
};

export const TUNNEL_METHOD_LABELS: Record<TunnelMethod, string> = {
  "direct-ssl": "Direct SSL/TLS",
  "direct-http": "Direct HTTP",
  "payload-injection": "Payload Injection",
  "ssl-sni": "SSL/SNI",
  websocket: "WebSocket",
  "dns-over-http": "DNS over HTTP",
  "dns-over-tls": "DNS over TLS",
  "http-proxy": "HTTP Proxy",
  "tcp-custom": "TCP Custom",
};
