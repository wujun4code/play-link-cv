# play.link-cv.com

> **吴骏 — 15 年架构经验，AI + 全栈端到端交付** / **Jun Wu — 15 Years of Architecture, AI + Full-Stack Delivery**

Interactive Playable CV & live engineering workbenches for **Jun Wu (吴骏)** — Senior Full-Stack / Senior .NET Backend / AI Application Engineer (15+ years experience).

## Playable Labs Included

1. **KStyler — AI Personal Styling SaaS (Web App + CRM/CMS)**: Mobile-first 5-tab Web App simulator grounded in the real SWN bone-structure × garment cut matrix (`Straight`/`Wave`/`Natural`), 12-season 4-axis color model, 4D Outfit Check, capsule wardrobe, and 8-shot OTO-2 MakeUp Blueprint — live-linked to the KStyler CRM/CMS control plane (7-slot dynamic AI provider routing with user overrides & failover, remote App Feature rollout toggling the 3rd mobile tab in real time, funnel geo-pricing, Stripe/PayPal Vault, built-in MCP Server tools, and RBAC/2FA audit stream).
2. **Panda Express — Digital Temp Log**: Split Store PWA & HQ Ops Dashboard with 2 BLE probes, live temp stabilization curve, BLE disconnect sampling isolation + auto-reconnect, genuine browser IndexedDB offline draft queue + Workbox sync flush, anomaly drill-down, and real CSV export.
3. **ClashForge — OpenWrt mihomo Control Plane & Android VPN Client**: Per-device LAN routing matrix with live auto-generated `mihomo` YAML, TPROXY & DNS/GeoIP2 packet route tracer, egress node RTT probe, 3-path QuickStart deployment wizard (CF Workers / VPS+CF / Subscription), and interactive `clashforgectl netdiag` / upgrade / Android APK profile sync CLI.
4. **Maersk — MEC Carrier Integration Platform**: Animated 5-node distributed pipeline (`Waybill API → Temporal → Carrier Gateway → Kafka → Webhook Push`), DDD new carrier scaffolding (`~2w/2 devs → ~1w/1 dev`), Carrier 503 timeout injection with Temporal exponential backoff retries, Saga compensation, and tiered P2/P1 Teams alerts.
5. **iHerb — Global E-commerce Catalog & UGC Engine**: Chain of Responsibility review pipeline (Purchase Verification → Frequency Guard → Compliance Check), live MongoDB → Elasticsearch search with keyword highlighting & ranking, RabbitMQ async `$1.00` reward worker, and Apollo GraphQL + Redis cache toggle (`142ms` vs `11ms`).
6. **LeanCloud — C# SDK Core & DevRel**: Interactive C# SDK snippets (`AVObject.SaveAsync`, `AVIMClient WebSocket Chat`, `AVFile.UploadAsync`), simulated 60 FPS Unity Game Loop & Main Thread Queue, and `MainThread Dispatcher ON/OFF` toggle (`IL2CPP AOT Safe` vs live `UnityException`).
7. **Early Engineering Milestones (2011–2014)**: Wicresoft Cloudbox PowerShell VDI terminal & Symbio Evernote Windows Phone Metro Live Tiles.

## Tech Stack

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4**
- **Framer Motion + Lucide React**
- Full **中文 / EN** bilingual switcher + printable **Classic Resume Modal**

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```

Production static assets are emitted to `dist/`, ready for zero-config deployment to Cloudflare Pages at `play.link-cv.com`.
