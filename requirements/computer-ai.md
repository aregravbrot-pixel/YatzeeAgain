---
id: REQ-004
title: Computer AI
status: draft
priority: medium
---

## Overview

The computer plays by the same rules as the human player, including access to the saved-throws mechanic.

## Decision making

The computer must make reasonable decisions for each step of its turn:

1. **Which dice to keep after each roll** — prefer combinations that maximise expected score given remaining open categories.
2. **When to stop rolling early** — if the current dice already yield a high-value result for an open category.
3. **Which category to score** — choose the category that maximises overall game outcome, considering remaining open categories and current board state.
4. **Whether to save a throw** — save when the current combination is strong but no good open category exists yet.

## Difficulty

- A single difficulty level is required for the initial version: a reasonable greedy strategy.
- The AI does not need to be optimal (no exhaustive search required), but should avoid obviously bad moves such as scratching high-value categories early.

## Transparency

- The UI should display the computer's dice and kept dice during its turn so the player can follow along.
- A short delay (e.g. 800 ms) should be added between computer actions to make the turn readable.
