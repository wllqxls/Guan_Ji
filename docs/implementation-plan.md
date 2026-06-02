# Shutdown Timer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:test-driven-development for logic and superpowers:verification-before-completion before final reporting.

**Goal:** Build an offline Electron shutdown timer that supports fixed-time and countdown modes with safe command execution.

**Architecture:** Pure time and config logic live in `src/shared`. Electron main process manages OS commands and persisted settings. Renderer uses the preload API and never directly runs system commands.

**Tech Stack:** Electron, Node.js built-in `node:test`, plain HTML/CSS/JavaScript, electron-builder for later `.exe` packaging.

---

## File Map

- `package.json`: npm scripts, app metadata, local dependencies.
- `src/shared/time.js`: calculates target times, durations, and display strings.
- `src/shared/config.js`: default settings and validation.
- `test/time.test.js`: tests fixed-time and countdown calculations.
- `src/main.js`: Electron lifecycle, IPC handlers, config file, shutdown commands.
- `src/preload.js`: exposes safe app API.
- `src/renderer/index.html`: app markup.
- `src/renderer/styles.css`: compact soft UI.
- `src/renderer/renderer.js`: UI state, inputs, timer, API calls.

## Tasks

### Task 1: Rules And Metadata

- Create `CLAUDE.md`.
- Create design and implementation docs.
- Create `package.json` with scripts:
  - `npm start`
  - `npm test`
  - `npm run pack`
  - `npm run dist`

### Task 2: Time Logic With Tests

- Write tests for:
  - fixed time later today
  - fixed time tomorrow when earlier than now
  - countdown seconds calculation
  - `HH:mm:ss` formatting
- Run tests and confirm they fail before implementation.
- Implement minimal logic in `src/shared/time.js`.
- Run tests again and confirm they pass.

### Task 3: Electron Main Process

- Create window with fixed compact size.
- Load local renderer file.
- Add IPC handlers:
  - `settings:load`
  - `settings:save`
  - `shutdown:start`
  - `shutdown:cancel`
- Run shutdown commands only in these explicit handlers.

### Task 4: Renderer UI

- Build the compact Chinese UI.
- Implement fused central editor/display:
  - Countdown mode: editable hour/minute, read-only seconds.
  - Fixed-time mode: editable hour/minute.
  - Running state: read-only countdown.
- Show estimated shutdown time before start.
- Disable unsafe edits while running.
- Show Chinese command errors.

### Task 5: Verification

- Run `npm test`.
- Install local dependencies if needed.
- Run Electron start smoke check when possible.
- Do not run real shutdown commands during automated verification.
