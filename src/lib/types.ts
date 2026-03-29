export interface ScanTarget {
  host: string;
  port: number;
  protocol: "tcp" | "udp";
}

export interface HostResult {
  id: string;
  host: string;
  ip: string;
  port: number;
  status: "open" | "closed" | "filtered";
  latency: number;
  ssl: boolean;
  sni: string;
  responseHeaders: Record<string, string>;
  timestamp: number;
  country?: string;
  isp?: string;
  httpStatus?: number;
  contentType?: string;
}

export type TunnelType =
  | "http-injector"
  | "ha-tunnel"
  | "naptan"
  | "slowdns"
  | "wireguard"
  | "openvpn"
  | "ssh"
  | "v2ray"
  | "trojan"
  | "shadowsocks";

export type TunnelMethod =
  | "direct-ssl"
  | "direct-http"
  | "payload-injection"
  | "ssl-sni"
  | "websocket"
  | "dns-over-http"
  | "dns-over-tls"
  | "http-proxy"
  | "tcp-custom";

export interface TunnelConfig {
  id: string;
  tunnelType: TunnelType;
  method: TunnelMethod;
  host: string;
  port: number;
  sni: string;
  payload: string;
  ssl: boolean;
  config: Record<string, any>;
  exportString: string;
  createdAt: number;
  testedByAI: boolean;
  aiTestResult?: AITestResult;
}

export interface AITestResult {
  agent: string;
  success: boolean;
  score: number;
  confidence: number;
  analysis: string;
  suggestions: string[];
  timestamp: number;
}

export interface AIAgent {
  id: string;
  name: string;
  provider: "deepseek" | "grok" | "gemini" | "huggingface" | "ollama" | "custom";
  model: string;
  endpoint: string;
  apiKey?: string;
  available: boolean;
}

export interface ScanConfig {
  targets: string[];
  ports: number[];
  timeout: number;
  concurrency: number;
  dnsServers: string[];
  checkSSL: boolean;
  checkSNI: boolean;
}

export interface NetworkAnalysis {
  id: string;
  timestamp: number;
  scanConfig: ScanConfig;
  hosts: HostResult[];
  configs: TunnelConfig[];
  aiTests: AITestResult[];
  status: "pending" | "running" | "completed" | "failed";
  progress: number;
}

export interface AppState {
  analysis: NetworkAnalysis | null;
  hosts: HostResult[];
  configs: TunnelConfig[];
  agents: AIAgent[];
  loading: boolean;
  error: string | null;
}

export const COMMON_PORTS = [
  80, 443, 8080, 8443, 3128, 8888, 9090, 9091,
  8000, 8001, 8008, 8280, 8880, 9000, 9001,
  53, 22, 21, 25, 587, 465, 993, 995,
  110, 143, 3389, 5900, 5901,
] as const;

export const SNI_CANDIDATES = [
  "www.google.com",
  "www.cloudflare.com",
  "www.amazon.com",
  "www.microsoft.com",
  "www.apple.com",
  "www.github.com",
  "www.wikipedia.org",
  "www.facebook.com",
  "www.netflix.com",
  "www.zoom.us",
  "www.office.com",
  "www.live.com",
  "www.yahoo.com",
  "www.bing.com",
  "www.reddit.com",
  "cdn.jsdelivr.net",
  "ajax.googleapis.com",
  "fonts.googleapis.com",
  "www.gstatic.com",
  "ssl.gstatic.com",
] as const;

export const PAYLOAD_TEMPLATES = {
  httpGet: "GET / HTTP/1.1[crlf]Host: [host][crlf]Connection: keep-alive[crlf][crlf]",
  httpConnect: "CONNECT [host_port] HTTP/1.1[crlf]Host: [host_port][crlf]Connection: keep-alive[crlf][crlf]",
  httpCustom: "GET / HTTP/1.1[crlf]Host: [host][crlf]Upgrade: websocket[crlf]Connection: Upgrade[crlf][crlf]",
  httpRealHost: "GET / HTTP/1.1[crlf]Host: [real_host][crlf]X-Forwarded-For: [host][crlf]Connection: keep-alive[crlf][crlf]",
  httpProxyAuth: "CONNECT [host_port] HTTP/1.1[crlf]Host: [host_port][crlf]Proxy-Authorization: Basic [auth][crlf][crlf]",
  websocket: "GET /ws HTTP/1.1[crlf]Host: [host][crlf]Upgrade: websocket[crlf]Connection: Upgrade[crlf]Sec-WebSocket-Key: [ws_key][crlf]Sec-WebSocket-Version: 13[crlf][crlf]",
} as const;

export const DEFAULT_PORTS_SCAN = [80, 443, 8080, 8443, 3128, 8888, 8000, 8001, 8280, 9090] as const;

export const DNS_SERVERS = [
  "8.8.8.8",
  "8.8.4.4",
  "1.1.1.1",
  "1.0.0.1",
  "9.9.9.9",
  "208.67.222.222",
  "208.67.220.220",
] as const;
