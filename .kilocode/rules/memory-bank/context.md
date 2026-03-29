# Active Context: NetBypass

## Current State

**Status**: ✅ Complete - AI-powered network analysis and tunnel config generator

## Recently Completed

- [x] Network scanner engine (TCP port checking, HTTP status probing, SSL/SNI detection)
- [x] Config generators for 7 tunnel types (HTTP Injector, HA Tunnel, V2Ray, Trojan, Shadowsocks, SSH, SlowDNS)
- [x] AI agent integration (DeepSeek, Grok, Gemini, Hugging Face) with config scoring
- [x] Dashboard UI with scanner, host results, config generator, and AI test panels
- [x] API routes: /api/scan, /api/generate, /api/ai-test, /api/hosts
- [x] Custom hooks for scan state management

## Current Structure

| File/Directory | Purpose |
|---|---|
| `src/lib/types.ts` | TypeScript types, constants (ports, SNI candidates, payload templates) |
| `src/lib/network.ts` | Network engine (DNS resolution, port checking, HTTP probing, SNI validation) |
| `src/lib/config-generator.ts` | Config generators for all tunnel types |
| `src/lib/ai-agents.ts` | AI agent integration and config scoring |
| `src/app/api/scan/route.ts` | POST: scan hosts, GET: probe/check endpoints |
| `src/app/api/generate/route.ts` | POST: generate configs from hosts |
| `src/app/api/ai-test/route.ts` | POST: test config with AI agents |
| `src/app/api/hosts/route.ts` | Host storage with caching |
| `src/app/page.tsx` | Landing page with feature overview |
| `src/app/dashboard/page.tsx` | Main dashboard with scanner + results |
| `src/components/Scanner.tsx` | Scan configuration UI |
| `src/components/HostResults.tsx` | Host results table with filtering |
| `src/components/ConfigGenerator.tsx` | Config list with AI testing, export, download |
| `src/hooks/useScanState.ts` | Scan state management hook |

## Features

1. **Network Scanner**: Auto-detect known hosts or custom targets, port presets, concurrency
2. **Host Detection**: IP resolution, latency measurement, SSL/SNI validation, HTTP status
3. **Config Generation**: 7 tunnel types with payload injection, SSL/SNI, WebSocket support
4. **AI Testing**: Score configs 0-100 with analysis and suggestions from multiple AI providers
5. **Export**: Copy to clipboard or download config files

## Session History

| Date | Changes |
|------|---------|
| 2026-03-29 | Built complete NetBypass application from Next.js template |
