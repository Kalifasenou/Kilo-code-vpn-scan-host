"use client";

import { useState, useMemo } from "react";

interface TunnelConfig {
  id: string;
  tunnelType: string;
  method: string;
  host: string;
  port: number;
  sni: string;
  payload: string;
  ssl: boolean;
  config: Record<string, any>;
  exportString: string;
  createdAt: number;
  testedByAI: boolean;
  aiTestResult?: {
    agent: string;
    success: boolean;
    score: number;
    confidence: number;
    analysis: string;
    suggestions: string[];
    timestamp: number;
  };
}

interface ConfigGeneratorProps {
  configs: TunnelConfig[];
  testResults: Record<string, { results: { agent: string; success: boolean; score: number; confidence: number; analysis: string; suggestions: string[] }[]; scoring: { averageScore: number; averageConfidence: number; recommendation: string } }>;
  onTest: (config: TunnelConfig, provider: string, apiKey: string) => Promise<void>;
  onTestAll: (provider: string, apiKey: string) => Promise<void>;
}

const TUNNEL_LABELS: Record<string, string> = {
  "http-injector": "HTTP Injector",
  "ha-tunnel": "HA Tunnel Plus",
  v2ray: "V2Ray / V2RayNG",
  trojan: "Trojan",
  shadowsocks: "Shadowsocks",
  ssh: "SSH Tunnel",
  slowdns: "SlowDNS",
};

const TUNNEL_ICONS: Record<string, string> = {
  "http-injector": "🚀",
  "ha-tunnel": "🔒",
  v2ray: "⚡",
  trojan: "🛡️",
  shadowsocks: "👁️",
  ssh: "🔑",
  slowdns: "🌐",
};

export default function ConfigGenerator({ configs, testResults, onTest, onTestAll }: ConfigGeneratorProps) {
  const [filterType, setFilterType] = useState<string>("all");
  const [selectedConfig, setSelectedConfig] = useState<TunnelConfig | null>(null);
  const [provider, setProvider] = useState("deepseek");
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);

  const types = useMemo(() => {
    const set = new Set(configs.map((c) => c.tunnelType));
    return ["all", ...Array.from(set)];
  }, [configs]);

  const filtered = useMemo(() => {
    if (filterType === "all") return configs;
    return configs.filter((c) => c.tunnelType === filterType);
  }, [configs, filterType]);

  const handleTest = async (config: TunnelConfig) => {
    if (!apiKey.trim()) return;
    setTesting(true);
    try {
      await onTest(config, provider, apiKey);
    } finally {
      setTesting(false);
    }
  };

  const handleTestAll = async () => {
    if (!apiKey.trim()) return;
    setTesting(true);
    try {
      await onTestAll(provider, apiKey);
    } finally {
      setTesting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (configs.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gray-800 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">No configs generated. Complete a scan first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Generated Configs</h2>
              <p className="text-sm text-gray-400">{configs.length} configurations ready</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                  filterType === t
                    ? "bg-purple-500/20 border-purple-500 text-purple-400"
                    : "border-gray-600 text-gray-400 hover:border-gray-500"
                }`}
              >
                {t === "all" ? "All" : `${TUNNEL_ICONS[t] || ""} ${TUNNEL_LABELS[t] || t}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-300"
          >
            <option value="deepseek">DeepSeek</option>
            <option value="grok">Grok (xAI)</option>
            <option value="gemini">Google Gemini</option>
            <option value="huggingface">Hugging Face</option>
          </select>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="API Key"
            className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={handleTestAll}
            disabled={testing || !apiKey.trim()}
            className="px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm rounded-lg transition-colors"
          >
            {testing ? "Testing..." : "Test All with AI"}
          </button>
        </div>

        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {filtered.map((config) => {
            const testResult = testResults[config.id];
            const score = testResult?.scoring?.averageScore;

            return (
              <div
                key={config.id}
                onClick={() => setSelectedConfig(selectedConfig?.id === config.id ? null : config)}
                className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                  selectedConfig?.id === config.id
                    ? "bg-purple-500/10 border-purple-500"
                    : "bg-gray-800/50 border-gray-700 hover:border-gray-600"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{TUNNEL_ICONS[config.tunnelType] || "🔧"}</span>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {TUNNEL_LABELS[config.tunnelType] || config.tunnelType}
                      </p>
                      <p className="text-xs text-gray-500">
                        {config.host}:{config.port} | {config.method}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {config.ssl && (
                      <span className="px-1.5 py-0.5 rounded text-xs bg-green-500/20 text-green-400">SSL</span>
                    )}
                    {score !== undefined && (
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        score >= 70 ? "bg-green-500/20 text-green-400" :
                        score >= 40 ? "bg-yellow-500/20 text-yellow-400" :
                        "bg-red-500/20 text-red-400"
                      }`}>
                        AI: {score}%
                      </span>
                    )}
                    {testResult?.scoring?.recommendation && (
                      <span className="text-xs text-gray-400 max-w-[200px] truncate">
                        {testResult.scoring.recommendation}
                      </span>
                    )}
                  </div>
                </div>

                {selectedConfig?.id === config.id && (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Payload</label>
                      <pre className="bg-gray-900 rounded-lg p-3 text-xs text-emerald-400 font-mono whitespace-pre-wrap overflow-x-auto">
                        {config.payload || "No payload"}
                      </pre>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-gray-500">Export Config</label>
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(config.exportString);
                            }}
                            className="px-2 py-0.5 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded"
                          >
                            Copy
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTest(config);
                            }}
                            disabled={testing || !apiKey.trim()}
                            className="px-2 py-0.5 text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded disabled:opacity-50"
                          >
                            Test with AI
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const blob = new Blob([config.exportString], { type: "text/plain" });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `${config.tunnelType}-${config.host}-${Date.now()}.txt`;
                              a.click();
                            }}
                            className="px-2 py-0.5 text-xs bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded"
                          >
                            Download
                          </button>
                        </div>
                      </div>
                      <pre className="bg-gray-900 rounded-lg p-3 text-xs text-gray-300 font-mono whitespace-pre-wrap overflow-x-auto max-h-[200px]">
                        {config.exportString}
                      </pre>
                    </div>

                    {testResult && (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500 font-medium">AI Test Results</p>
                        {testResult.results.map((r, i) => (
                          <div key={i} className="bg-gray-900 rounded-lg p-3 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-white">{r.agent}</span>
                              <div className="flex gap-2">
                                <span className={`text-xs ${r.score >= 50 ? "text-green-400" : "text-red-400"}`}>
                                  Score: {r.score}%
                                </span>
                                <span className="text-xs text-gray-500">
                                  Confidence: {r.confidence}%
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-400">{r.analysis}</p>
                            {r.suggestions.length > 0 && (
                              <div className="mt-1">
                                {r.suggestions.map((s: string, j: number) => (
                                  <p key={j} className="text-xs text-yellow-400/80">{"- "}{s}</p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
