---
id: REQ-005
title: Web UI
status: ready
priority: high
---

## Overview

The game runs entirely in the browser as a local HTML page — no server or install required.

## Layout

- **Scorecard** — shows all scoring categories and current scores for both player and computer, side by side.
- **Dice area** — displays the 6 dice with their current values. Dice can be clicked to toggle keep/re-roll.
- **Action bar** — roll button, use-saved-throw button.
- **Saved throws panel** — shows the saved throw count for both the player and the computer
- **Turn indicator** — clearly shows whose turn it is and how many rolls remain.

## Interactions

- Clicking a die toggles whether it is kept for the next roll.
- Clicking "Roll" rolls all non-kept dice (disabled if 3 rolls already used and saved throw count is 0).
- Clicking use-saved-throw button after throw 3 enables an extra throw given saved throw count > 0
- Clicking use-saved-throw button should decrement saved throw count by one given saved throw count > 0
- Clicking a scorecard row registers that category for the current roll ( only unused rows are clickable).
- After Clicking a scorecard row any remaining throws in that turn is added to the saved throws count
- Hovering a scorecard row previews the score that would be entered.

## Computer turn

- During the computer's turn, the dice area displays the computer's current dice and highlights which dice it is keeping.
- All player controls (dice clicking, roll button, scorecard rows) are disabled during the computer's turn.
- Each computer action (roll, keep decision, scoring) is separated by an ~800 ms delay so the player can follow along.

## End of game

- A summary dialog shows final scores, upper section bonus, and the winner.
- A "Play again" button resets the game.

## Technical constraints

- Pure HTML + CSS + JavaScript, no build step.
- All logic must be unit-testable (separate from DOM code).
