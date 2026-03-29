"use client";

import { useState } from "react";
import Scanner from "@/components/Scanner";
import HostResults from "@/components/HostResults";
import ConfigGenerator from "@/components/ConfigGenerator";
import { useScanState } from "@/hooks/useScanState";
import Link from "next/link";

export default function DashboardPage() {
  const { state, startScan, testConfig, testAllConfigs } = useScanState();
  const [selectedHostId, setSelectedHostId] = useState<string>();
  const [activeTab, setActiveTab] = useState<"scan" | "hosts" | "configs">("scan");

  const selectedHost = state.hosts.find((h) => h.id === selectedHostId);

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">NetBypass</h1>
                <p className="text-xs text-gray-500">AI-Powered Network Analysis</p>
              </div>
            </div>
            <nav className="flex items-center gap-1">
              <Link
                href="/"
                className="px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Home
              </Link>
              <Link
                href="/dashboard"
                className="px-3 py-1.5 text-sm text-emerald-400 font-medium"
              >
                Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-800 pb-4">
          {(["scan", "hosts", "configs"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                activeTab === tab
                  ? "bg-emerald-500/20 text-emerald-400 font-medium"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {tab === "scan" && "Scanner"}
              {tab === "hosts" && `Hosts (${state.hosts.length})`}
              {tab === "configs" && `Configs (${state.configs.length})`}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${
                state.status === "idle" ? "bg-gray-500" :
                state.status === "completed" ? "bg-emerald-500" :
                state.status === "error" ? "bg-red-500" :
                "bg-yellow-500 animate-pulse"
              }`} />
              <span className="capitalize">{state.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Scanner
              onScan={startScan}
              status={state.status}
              progress={state.progress}
              message={state.message}
            />

            {selectedHost && (
              <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-medium text-white">Selected Host</h3>
                <div className="space-y-1 text-xs">
                  <p className="text-gray-400">
                    <span className="text-gray-500">Host:</span> {selectedHost.host}
                  </p>
                  <p className="text-gray-400">
                    <span className="text-gray-500">IP:</span> {selectedHost.ip}
                  </p>
                  <p className="text-gray-400">
                    <span className="text-gray-500">Port:</span> {selectedHost.port}
                  </p>
                  <p className="text-gray-400">
                    <span className="text-gray-500">SSL:</span> {selectedHost.ssl ? "Yes" : "No"}
                  </p>
                  {selectedHost.sni && (
                    <p className="text-gray-400">
                      <span className="text-gray-500">SNI:</span> {selectedHost.sni}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-medium text-white">Supported Tools</h3>
              <div className="space-y-2">
                {[
                  { name: "HTTP Injector", icon: "🚀", desc: "Android tunnel app" },
                  { name: "HA Tunnel Plus", icon: "🔒", desc: "Android tunnel app" },
                  { name: "V2Ray / V2RayNG", icon: "⚡", desc: "Cross-platform proxy" },
                  { name: "Trojan", icon: "🛡️", desc: "Undetectable proxy" },
                  { name: "Shadowsocks", icon: "👁️", desc: "Encrypted proxy" },
                  { name: "SSH Tunnel", icon: "🔑", desc: "Secure shell tunnel" },
                  { name: "SlowDNS", icon: "🌐", desc: "DNS tunneling" },
                ].map((tool) => (
                  <div key={tool.name} className="flex items-center gap-2 text-xs">
                    <span>{tool.icon}</span>
                    <span className="text-gray-300">{tool.name}</span>
                    <span className="text-gray-600 ml-auto">{tool.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {activeTab === "scan" && (
              <>
                <HostResults
                  hosts={state.hosts}
                  onSelect={(h) => setSelectedHostId(h.id)}
                  selectedId={selectedHostId}
                />
                {state.configs.length > 0 && (
                  <ConfigGenerator
                    configs={state.configs}
                    testResults={state.testResults}
                    onTest={testConfig}
                    onTestAll={testAllConfigs}
                  />
                )}
              </>
            )}
            {activeTab === "hosts" && (
              <HostResults
                hosts={state.hosts}
                onSelect={(h) => setSelectedHostId(h.id)}
                selectedId={selectedHostId}
              />
            )}
            {activeTab === "configs" && (
              <ConfigGenerator
                configs={state.configs}
                testResults={state.testResults}
                onTest={testConfig}
                onTestAll={testAllConfigs}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-800 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-gray-600">
            NetBypass - AI-powered network analysis and tunnel configuration
          </p>
        </div>
      </footer>
    </div>
  );
}
