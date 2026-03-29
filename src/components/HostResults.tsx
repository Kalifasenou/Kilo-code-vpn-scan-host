"use client";

import { useState } from "react";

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

interface HostResultsProps {
  hosts: HostResult[];
  onSelect?: (host: HostResult) => void;
  selectedId?: string;
}

export default function HostResults({ hosts, onSelect, selectedId }: HostResultsProps) {
  const [sortBy, setSortBy] = useState<"host" | "latency" | "port">("latency");
  const [filterSSL, setFilterSSL] = useState<boolean | null>(null);

  const filtered = hosts
    .filter((h) => {
      if (filterSSL === null) return true;
      return h.ssl === filterSSL;
    })
    .sort((a, b) => {
      if (sortBy === "host") return a.host.localeCompare(b.host);
      if (sortBy === "latency") return a.latency - b.latency;
      return a.port - b.port;
    });

  if (hosts.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gray-800 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">No hosts discovered yet. Start a scan to find open hosts.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Discovered Hosts</h2>
            <p className="text-sm text-gray-400">{hosts.length} open hosts found</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "host" | "latency" | "port")}
            className="bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 text-xs text-gray-300"
          >
            <option value="latency">Sort: Latency</option>
            <option value="host">Sort: Host</option>
            <option value="port">Sort: Port</option>
          </select>
          <button
            onClick={() => setFilterSSL(null)}
            className={`px-2 py-1 text-xs rounded-lg border ${filterSSL === null ? "bg-blue-500/20 border-blue-500 text-blue-400" : "border-gray-600 text-gray-400"}`}
          >
            All
          </button>
          <button
            onClick={() => setFilterSSL(true)}
            className={`px-2 py-1 text-xs rounded-lg border ${filterSSL === true ? "bg-green-500/20 border-green-500 text-green-400" : "border-gray-600 text-gray-400"}`}
          >
            SSL
          </button>
          <button
            onClick={() => setFilterSSL(false)}
            className={`px-2 py-1 text-xs rounded-lg border ${filterSSL === false ? "bg-yellow-500/20 border-yellow-500 text-yellow-400" : "border-gray-600 text-gray-400"}`}
          >
            Non-SSL
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-700">
              <th className="pb-2 pr-4">Host</th>
              <th className="pb-2 pr-4">IP</th>
              <th className="pb-2 pr-4">Port</th>
              <th className="pb-2 pr-4">SSL</th>
              <th className="pb-2 pr-4">SNI</th>
              <th className="pb-2 pr-4">HTTP</th>
              <th className="pb-2 pr-4">Latency</th>
              <th className="pb-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((host) => (
              <tr
                key={host.id}
                onClick={() => onSelect?.(host)}
                className={`border-b border-gray-800 cursor-pointer transition-colors ${
                  selectedId === host.id
                    ? "bg-emerald-500/10"
                    : "hover:bg-gray-800/50"
                }`}
              >
                <td className="py-2.5 pr-4 text-white font-medium">{host.host}</td>
                <td className="py-2.5 pr-4 text-gray-400 font-mono text-xs">{host.ip}</td>
                <td className="py-2.5 pr-4 text-gray-300">{host.port}</td>
                <td className="py-2.5 pr-4">
                  {host.ssl ? (
                    <span className="px-1.5 py-0.5 rounded text-xs bg-green-500/20 text-green-400">Yes</span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-xs bg-gray-700 text-gray-500">No</span>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-gray-400 text-xs max-w-[120px] truncate">
                  {host.sni || "-"}
                </td>
                <td className="py-2.5 pr-4">
                  {host.httpStatus ? (
                    <span className={`px-1.5 py-0.5 rounded text-xs ${
                      host.httpStatus >= 200 && host.httpStatus < 300
                        ? "bg-green-500/20 text-green-400"
                        : host.httpStatus >= 300 && host.httpStatus < 400
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }`}>
                      {host.httpStatus}
                    </span>
                  ) : "-"}
                </td>
                <td className="py-2.5 pr-4">
                  <span className={`text-xs ${
                    host.latency < 100 ? "text-green-400" : host.latency < 300 ? "text-yellow-400" : "text-red-400"
                  }`}>
                    {host.latency}ms
                  </span>
                </td>
                <td className="py-2.5">
                  <span className="px-1.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">
                    {host.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
