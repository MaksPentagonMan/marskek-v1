# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Local read-only dashboard ("marskek") for a Marstek Venus E Mini battery (fw 309, UPS mode) via its Local API: JSON-RPC over UDP.
Stack: NestJS + Prisma 7 + PostgreSQL (`backend/`) + React/Vite (`frontend/`), pnpm workspaces. Single user; reachable on LAN and via Tailscale only. No auth except a future `/admin` (translations editor, password from `.env`).

## Working mode

The owner writes the code. Guide step by step (one small step per reply, explained code), review on request ("перевір") by reading files and running tests. Do not edit project files unless explicitly asked.

## Hard safety rule — read-only device access

- Only methods in `ALLOWED_METHODS` (`shared/marstek-client.ts`) may ever be sent. `assertReadOnly()` throws before anything is sent.
- Never add Set/mode/limit/power/firmware methods. Docs also contain dangerous methods without "Set" in the name (`DOD.SET`, `Ble.Adv`, `Led.Ctrl`, `Set.Ver`, `Reset.Factory`) — keep the whitelist an exact Set, never a pattern.
- One request at a time, ≥3 s between requests. Poll interval is 30 s (owner's decision; never below 15 s).

## Toolchain

- Node 24 via fnm (`.nvmrc`), pnpm pinned through corepack (`packageManager` in root `package.json`). Always use `pnpm`, never `npm`/`npx`.
- Non-interactive shells may not have fnm on PATH (falls back to system Node 22 and no pnpm) — run commands via `zsh -ic '...'` if `pnpm` is missing.
- pnpm is strict: a package is importable only if listed in that workspace's `package.json`. Build scripts are allowed per package in `pnpm-workspace.yaml` (`allowBuilds`).

## Commands (from repo root unless noted)

- `pnpm install` — installs root + `backend` + `frontend`.
- `pnpm test` — root tests (node:test) in `shared/tests/`. Single test: `node --test --test-name-pattern "<name>" shared/tests/*.test.ts`.
- `pnpm lint` — oxlint (type-aware) over the whole repo, config `.oxlintrc.json`. `pnpm format` — prettier, config `.prettierrc` / `.prettierignore`.
- `pnpm probe` — discovers the station and dumps every allowed method's reply to `probe/out/<method>.json`.
- `docker compose up -d` — Postgres 17, project `marskek`, bound to `127.0.0.1:${POSTGRES_PORT}`.
- `backend/`: `pnpm start:dev` (port `BACKEND_PORT`, all routes under `/api`), `pnpm test` (Vitest), `pnpm prisma <cmd>`.
- `frontend/`: `pnpm dev` (port `FRONTEND_PORT`, proxies `/api` → backend), `pnpm build`.

## Architecture / conventions

- Root `shared/` and `probe/` are TypeScript run directly by Node (type stripping): no enums, no constructor parameter properties, imports use `.ts` extensions, ESM.
- `backend/` is NestJS 12 ESM: relative imports end in `.js`. Global prefix `api` (`backend/src/main.ts`). Plan: one feature = one Nest module.
- `shared/marstek-client.ts` is the only code that talks to the device; probe and backend both reuse `MarstekClient`. It binds UDP `0.0.0.0:<MARSTEK_PORT>` (same port as the device), enables broadcast, matches replies by `id`, ignores its own broadcast echo, 5 s timeout, 3 attempts. Use the reply's source address as the device IP, not `Wifi.GetStatus.sta_ip` (can be stale).
- All config lives in the root `.env` (template `.env.example`); every value is defined once. Backend, Vite config and `backend/prisma.config.ts` load it with `process.loadEnvFile(new URL(..., import.meta.url))`. Node does not expand `${VAR}` in `.env`, so the Postgres URL is built in `prisma.config.ts` from `POSTGRES_*` — there is no `DATABASE_URL`.
- Prisma 7: schema `backend/prisma/schema.prisma`, client generated to `backend/generated/prisma` (gitignored), Postgres driver via `@prisma/adapter-pg`. Schema changes only through `pnpm prisma migrate dev`.
- Naming: `marstek` for anything about the device (`MarstekClient`, `MARSTEK_*`); `marskek` for the app itself (compose project, DB, `marskek-backend`, `marskek-frontend`).

## Device facts (verified by probe, trust over the PDF docs)

- Poll only `ES.GetStatus` + `Bat.GetStatus`. `PV.GetStatus` never replies.
- SOC = `Bat.soc`, remaining Wh = `Bat.bat_capacity`, temp = `Bat.bat_temp`, load = `ES.offgrid_power`.
- Grid present ⇔ `ES.ongrid_power != 0` (0 during an outage). There is no `bat_power` field.
- Energy used during an outage = Δ `ES.total_load_energy`. Station stops discharging at ~12% SOC (DOD 88).
- The Local API sometimes goes silent (ping OK, no UDP replies); toggling Local API in the Marstek app fixes it. Backend must log every poll success/failure and the UI should hint at this.
