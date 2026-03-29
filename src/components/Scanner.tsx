"use client";

import { useState } from "react";

interface ScannerProps {
  onScan: (targets?: string[], ports?: number[]) => Promise<void>;
  status: string;
  progress: number;
  message: string;
}

const PRESET_PORTS = [
  { label: "HTTP (80, 8080)", ports: [80, 8080] },
  { label: "HTTPS (443, 8443)", ports: [443, 8443] },
  { label: "Proxy (3128, 8888)", ports: [3128, 8888] },
  { label: "All Common", ports: [80, 443, 8080, 8443, 3128, 8888, 8000, 8001, 8280, 9090] },
];

export default function Scanner({ onScan, status, progress, message }: ScannerProps) {
  const [customTargets, setCustomTargets] = useState("");
  const [selectedPorts, setSelectedPorts] = useState<number[]>([80, 443, 8080, 8443, 3128, 8888]);
  const [useCustom, setUseCustom] = useState(false);

  const isScanning = status === "scanning" || status === "generating" || status === "testing";

  const handleScan = () => {
    const targets = useCustom && customTargets.trim()
      ? customTargets.split("\n").map((t) => t.trim()).filter(Boolean)
      : undefined;
    onScan(targets, selectedPorts);
  };

  const togglePortPreset = (ports: number[]) => {
    setSelectedPorts((prev) => {
      const hasAll = ports.every((p) => prev.includes(p));
      if (hasAll) return prev.filter((p) => !ports.includes(p));
      return [...new Set([...prev, ...ports])];
    });
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Network Scanner</h2>
          <p className="text-sm text-gray-400">Discover open hosts and working SNI</p>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-gray-300 mb-2">
          <input
            type="checkbox"
            checked={useCustom}
            onChange={(e) => setUseCustom(e.target.checked)}
            className="rounded bg-gray-700 border-gray-600"
          />
          Use custom targets (one per line)
        </label>
        {useCustom && (
          <textarea
            value={customTargets}
            onChange={(e) => setCustomTargets(e.target.value)}
            placeholder="www.example.com&#10;api.example.com&#10;cdn.example.com"
            className="w-full h-24 bg-gray-800 border border-gray-600 rounded-lg p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-mono"
          />
        )}
        {!useCustom && (
          <p className="text-sm text-gray-500 italic">
            Auto-detect: Scans known popular hosts (Google, Cloudflare, Microsoft, etc.)
          </p>
        )}
      </div>

      <div>
        <label className="text-sm text-gray-300 mb-2 block">Port Presets</label>
        <div className="flex flex-wrap gap-2">
          {PRESET_PORTS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => togglePortPreset(preset.ports)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                preset.ports.every((p) => selectedPorts.includes(p))
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                  : "bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Selected: {selectedPorts.sort((a, b) => a - b).join(", ")}
        </p>
      </div>

      <button
        onClick={handleScan}
        disabled={isScanning}
        className={`w-full py-3 rounded-lg font-medium text-sm transition-all ${
          isScanning
            ? "bg-gray-700 text-gray-400 cursor-not-allowed"
            : "bg-emerald-500 hover:bg-emerald-600 text-white"
        }`}
      >
        {isScanning ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {status === "scanning" && "Scanning network..."}
            {status === "generating" && "Generating configs..."}
            {status === "testing" && "Testing with AI..."}
          </span>
        ) : (
          "Start Scan"
        )}
      </button>

      {isScanning && (
        <div className="space-y-1">
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400">{message}</p>
        </div>
      )}

      {status === "error" && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
          <p className="text-sm text-red-400">{message}</p>
        </div>
      )}

      {status === "completed" && !isScanning && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
          <p className="text-sm text-emerald-400">{message}</p>
        </div>
      )}
    </div>
  );
}
