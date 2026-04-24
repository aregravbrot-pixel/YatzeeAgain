---
id: REQ-005
title: Web UI
status: draft
priority: high
---

## Overview

The game runs entirely in the browser as a local HTML page — no server or install required.

## Layout

- **Scorecard** — shows all scoring categories and current scores for both player and computer, side by side.
- **Dice area** — displays the 6 dice with their current values. Dice can be clicked to toggle keep/re-roll.
- **Action bar** — roll button, save-throw button, and (when applicable) use-saved-throw button.
- **Saved throws panel** — shows the player's saved throws (up to 2), each with a "use" button.
- **Turn indicator** — clearly shows whose turn it is and how many rolls remain.

## Interactions

- Clicking a die toggles whether it is kept for the next roll.
- Clicking "Roll" rolls all non-kept dice (disabled if 3 rolls already used or no category left).
- Clicking a scorecard row registers that category for the current roll (only available rows are clickable).
- Hovering a scorecard row previews the score that would be entered.
- "Save throw" saves the currently kept dice as a saved throw (only available after the 1st or 2nd roll).
- "Use saved throw" replaces the current dice with a saved throw at the start of a turn.

## End of game

- A summary dialog shows final scores, upper section bonus, and the winner.
- A "Play again" button resets the game.

## Technical constraints

- Pure HTML + CSS + JavaScript, no build step.
- All logic must be unit-testable (separate from DOM code).
