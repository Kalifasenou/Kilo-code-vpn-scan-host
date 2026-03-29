# Product Context: NetBypass

## Why This App Exists

Users in restricted network environments need working tunnel configurations for apps like HTTP Injector and HA Tunnel Plus. Finding working hosts and generating correct configs manually is tedious. NetBypass automates the entire process with AI validation.

## Problems It Solves

1. **Host Discovery**: Automatically scans and finds open hosts with SNI compatibility
2. **Config Generation**: Creates ready-to-use configs for 7+ tunnel apps
3. **Quality Assurance**: AI agents score and analyze configs before users try them
4. **Time Savings**: One-click scan-to-config workflow

## User Flow

1. Open dashboard, configure scan (targets, ports)
2. Start scan - discovers open hosts with SSL/SNI info
3. View results table with filtering/sorting
4. Click a host to see generated configs
5. Test configs with AI agents (enter API key)
6. Copy or download working configs
7. Import into HTTP Injector / HA Tunnel / etc.

## Key UX Goals

- Dark theme for developer/sysadmin users
- Real-time progress feedback during scanning
- AI confidence scores for quick decision-making
- One-click copy/download for configs
