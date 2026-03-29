# Project Brief: NetBypass

## Purpose

AI-powered network analysis and tunnel configuration generator. Scans networks to detect working hosts, generates configurations for popular tunnel apps (HTTP Injector, HA Tunnel Plus, V2Ray, etc.), and uses AI agents to test and score configs before deployment.

## Target Users

- Users in restricted network environments needing tunnel configurations
- Network administrators testing connectivity
- Developers working with proxy/tunnel technologies

## Core Use Case

1. Scan network to discover open hosts with SSL/SNI compatibility
2. Generate tunnel configurations for detected hosts
3. AI agents (DeepSeek, Grok, Gemini, Hugging Face) analyze and score configs
4. Export working configs for HTTP Injector, HA Tunnel Plus, V2Ray, etc.

## Key Requirements

### Must Have
- Network scanning (TCP port probing, HTTP status checking)
- SSL/TLS SNI detection
- Config generation for: HTTP Injector, HA Tunnel, V2Ray, Trojan, Shadowsocks, SSH, SlowDNS
- AI agent integration for config testing
- Copy/download export

### Supported Tools
- HTTP Injector (Android)
- HA Tunnel Plus (Android)
- V2Ray / V2RayNG
- Trojan
- Shadowsocks
- SSH Tunnel
- SlowDNS

## Tech Stack
- Next.js 16 + React 19 + TypeScript + Tailwind CSS 4
- Bun as package manager
- Node.js net/dns/tls modules for network scanning
- Free AI APIs (DeepSeek, Gemini, Hugging Face) for config testing
