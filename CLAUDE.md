# Guan Ji Project Rules

## Project Goal

Build an offline Windows shutdown timer desktop app. The first version is a compact Electron app that supports fixed-time shutdown and countdown shutdown.

## Communication

- Chat with the user in Chinese.
- Keep code, commands, file names, and variable names in English.
- Explain technical decisions in plain language when reporting progress.

## Safety Boundaries

- Never run `shutdown /s /t ...` automatically when the app opens, mode changes, or inputs change.
- Only run `shutdown /s /t seconds` after the user clicks the start button.
- Only run `shutdown /a` after the user clicks the cancel button.
- Automated tests must not call real shutdown commands.
- Do not store private data. Store only the last selected mode and time values.
- Do not modify `.env`, secrets, CI/CD config, or system settings without explicit user approval.
- Do not delete files or directories without explicit user approval.
- Do not push, rebase, force push, or reset git history without explicit user approval.

## Structure

- `src/main.js`: Electron main process, window setup, config file access, and shutdown command execution.
- `src/preload.js`: Safe bridge between renderer and main process.
- `src/renderer/`: UI files.
- `src/shared/time.js`: Pure time calculation helpers.
- `src/shared/config.js`: Config validation and defaults.
- `test/`: Node test files for pure logic.
- `docs/`: Product and implementation notes.

## UI Rules

- The interface is Chinese.
- Use a cute, soft, compact style with cream white, light pink, mint green, and pale purple.
- The central display area is both the input area before start and the countdown display after start.
- Fixed-time mode uses the central area for editable `HH:mm`.
- Countdown mode uses the central area for editable `HH:mm:00`; seconds are shown but not user-editable before start.
- After start, the central display becomes read-only and refreshes every second.
- Do not use online images, online fonts, ads, accounts, cloud sync, or network-only assets.

## Verification

- Run `npm test` after logic changes.
- Run `npm run lint` when available.
- Run `npm run build` or `npm run pack` only when dependencies are installed and the command is configured.
- Before claiming the app works, verify with a fresh command result.
