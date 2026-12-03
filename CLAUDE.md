# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Local read-only dashboard ("marskek") for a Marstek Venus E Mini battery (fw 309, UPS mode) via its Local API: JSON-RPC over UDP.
Stack: NestJS + Prisma + PostgreSQL (`backend/`, in progress) + React/Vite (`frontend/`, not started). Single user, LAN only, no auth.

## Working mode

The owner writes the code. Guide step by step (one small step per reply, explained code), review on request ("перевір") by reading files and running tests. Do not edit project files unless explicitly asked.

## Hard safety rule — read-only device access

- Only methods in `ALLOWED_METHODS` (`shared/marstek-client.ts`) may ever be sent. `assertReadOnly()` throws before anything is sent.
- Never add Set/mode/limit/power/firmware methods. Docs also contain dangerous methods without "Set" in the name (`DOD.SET`, `Ble.Adv`, `Led.Ctrl`, `Set.Ver`, `Reset.Factory`) — keep the whitelist an exact Set, never a pattern.
- One request at a time, ≥3 s between requests, polling no faster than every 15–30 s.

## Commands

- `npm test` — root tests (node:test): `node --experimental-strip-types --test shared/tests/*.test.ts`. Single test: add `--test-name-pattern "<name>"`.
- `npm run probe` — discovers the station (IP from `.env` or broadcast) and dumps every allowed method's reply to `probe/out/<method>.json`.
- `docker compose up -d` — Postgres 17, project `marskek`, bound to `127.0.0.1:${POSTGRES_PORT}` (55432).
- `backend/`: `npm run start:dev`, `npm test` (Vitest), `npm run lint` (oxlint). npm 10 crashes installing here (`edgesOut` bug) — use `npx -y npm@11 install`.

## Architecture / conventions

- Root runs TypeScript directly on Node 22 with `--experimental-strip-types`: no enums, no constructor parameter properties, imports use `.ts` extensions, ESM (`"type": "module"`).
- `backend/` is a NestJS 12 ESM project: relative imports end in `.js`.
- `shared/marstek-client.ts` is the only code that talks to the device; probe and backend both reuse `MarstekClient`. It binds UDP `0.0.0.0:<MARSTEK_PORT>` (same port as the device), enables broadcast, matches replies by `id`, ignores its own broadcast echo, 5 s timeout, 3 attempts. Use the reply's source address as the device IP, not `Wifi.GetStatus.sta_ip` (can be stale).
- Config lives in the root `.env` (see `.env.example`): `MARSTEK_IP`, `MARSTEK_PORT`, `MARSTEK_BROADCAST`, `POSTGRES_*`, `DATABASE_URL` (built with `${}` from the others).
- Naming: `marstek` for anything about the device (`MarstekClient`, `MARSTEK_*`); `marskek` for the app itself (compose project, DB, packages).

## Device facts (verified by probe, trust over the PDF docs)

- Poll only `ES.GetStatus` + `Bat.GetStatus`. `PV.GetStatus` never replies.
- SOC = `Bat.soc`, remaining Wh = `Bat.bat_capacity`, temp = `Bat.bat_temp`, load = `ES.offgrid_power`.
- Grid present ⇔ `ES.ongrid_power != 0` (0 during an outage). There is no `bat_power` field.
- Energy used during an outage = Δ `ES.total_load_energy`. Station stops discharging at ~12% SOC (DOD 88).
- The Local API sometimes goes silent (ping OK, no UDP replies); toggling Local API in the Marstek app fixes it. Backend must log every poll success/failure and the UI should hint at this.
