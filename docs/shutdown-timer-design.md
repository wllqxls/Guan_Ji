# Windows Shutdown Timer Design

## Goal

Create an offline Windows desktop tool for scheduling shutdowns. It must feel simple enough for non-technical users and safe enough that the app never schedules a shutdown until the user explicitly clicks start.

## MVP

- Fixed-time shutdown: user chooses hour and minute. If the selected time is earlier than now, schedule it for tomorrow.
- Countdown shutdown: user chooses hours and minutes.
- Central area is both setup and display:
  - Before start, it is editable.
  - After start, it becomes a large read-only `HH:mm:ss` countdown.
- Show the estimated shutdown time before start.
- Start button schedules shutdown with `shutdown /s /t seconds`.
- Cancel button aborts the plan with `shutdown /a`.
- Show Chinese error messages when system commands fail.
- Remember only mode and time values in a local config file.

## Not In MVP

- Tray mode.
- Startup on boot.
- Auto update.
- Cloud sync or accounts.
- Logs beyond simple in-app status.
- Custom shutdown actions other than Windows shutdown.

## Architecture

Use Electron with plain HTML/CSS/JavaScript. The main process owns all system access, including local config and Windows shutdown commands. The renderer owns display state and sends explicit user actions through a narrow preload API.

## Safety

The app must treat input edits as calculation-only events. Editing values, switching modes, loading saved settings, or opening the app must never call Windows shutdown commands.

## Visual Direction

Compact desktop window, cream white base, soft pink cancellation accents, mint green primary action, pale purple selected states. The design should feel soft and friendly while keeping the countdown and controls very clear.
