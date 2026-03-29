"use client";

import { useState, useCallback } from "react";

export interface ScanState {
  status: "idle" | "scanning" | "generating" | "testing" | "completed" | "error";
  progress: number;
  message: string;
  hosts: HostResult[];
  configs: TunnelConfig[];
  testResults: Record<string, { results: AITestResult[]; scoring: { averageScore: number; averageConfidence: number; recommendation: string } }>;
}

interface HostResult {
  id: string;
  host: string;
  ip: string;
  port: number;
  status: string;
  latency: number;
  ssl: boolean;
  sni: string;
  responseHeaders: Record<string, string>;
  timestamp: number;
  httpStatus?: number;
  contentType?: string;
}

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
  aiTestResult?: AITestResult;
}

interface AITestResult {
  agent: string;
  success: boolean;
  score: number;
  confidence: number;
  analysis: string;
  suggestions: string[];
  timestamp: number;
}

export function useScanState() {
  const [state, setState] = useState<ScanState>({
    status: "idle",
    progress: 0,
    message: "",
    hosts: [],
    configs: [],
    testResults: {},
  });

  const startScan = useCallback(async (targets?: string[], ports?: number[]) => {
    setState((s) => ({
      ...s,
      status: "scanning",
      progress: 10,
      message: "Starting network scan...",
      hosts: [],
      configs: [],
      testResults: {},
    }));

    try {
      const scanRes = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targets: targets || [],
          ports: ports || [80, 443, 8080, 8443, 3128, 8888, 8000, 8001],
          timeout: 5000,
          concurrency: 10,
        }),
      });

      const scanData = await scanRes.json();

      if (!scanData.success) {
        throw new Error(scanData.error || "Scan failed");
      }

      setState((s) => ({
        ...s,
        progress: 50,
        message: `Found ${scanData.openHosts} open hosts. Generating configs...`,
        hosts: scanData.hosts,
        status: "generating",
      }));

      const genRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hosts: scanData.hosts }),
      });

      const genData = await genRes.json();

      if (!genData.success) {
        throw new Error(genData.error || "Config generation failed");
      }

      setState((s) => ({
        ...s,
        progress: 80,
        message: `Generated ${genData.total} configs. Ready for AI testing.`,
        configs: genData.configs,
        status: "completed",
      }));
    } catch (error) {
      setState((s) => ({
        ...s,
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      }));
    }
  }, []);

  const testConfig = useCallback(
    async (config: TunnelConfig, provider: string, apiKey: string) => {
      const host = state.hosts.find((h) => h.host === config.host);

      setState((s) => ({
        ...s,
        status: "testing",
        message: `Testing config with ${provider}...`,
      }));

      try {
        const res = await fetch("/api/ai-test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config,
            host,
            provider,
            apiKey,
          }),
        });

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.error || "AI test failed");
        }

        setState((s) => ({
          ...s,
          status: "completed",
          message: "Test completed",
          testResults: {
            ...s.testResults,
            [config.id]: data,
          },
        }));

        return data;
      } catch (error) {
        setState((s) => ({
          ...s,
          status: "error",
          message: error instanceof Error ? error.message : "Test failed",
        }));
        throw error;
      }
    },
    [state.hosts]
  );

  const testAllConfigs = useCallback(
    async (provider: string, apiKey: string) => {
      setState((s) => ({
        ...s,
        status: "testing",
        message: `Testing ${state.configs.length} configs with ${provider}...`,
      }));

      const results: Record<string, { results: AITestResult[]; scoring: { averageScore: number; averageConfidence: number; recommendation: string } }> = {};

      for (let i = 0; i < state.configs.length; i++) {
        const config = state.configs[i];
        const host = state.hosts.find((h) => h.host === config.host);

        try {
          const res = await fetch("/api/ai-test", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ config, host, provider, apiKey }),
          });
          const data = await res.json();
          if (data.success) {
            results[config.id] = data;
          }
        } catch {
          // skip
        }

        setState((s) => ({
          ...s,
          progress: Math.round(((i + 1) / state.configs.length) * 100),
        }));
      }

      setState((s) => ({
        ...s,
        status: "completed",
        message: `Tested ${Object.keys(results).length} configs`,
        testResults: { ...s.testResults, ...results },
      }));
    },
    [state.configs, state.hosts]
  );

  return {
    state,
    startScan,
    testConfig,
    testAllConfigs,
  };
}
