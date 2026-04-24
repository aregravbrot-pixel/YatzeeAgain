---
id: REQ-003
title: Saved Throws
status: draft
priority: medium
---

## Overview

Players may save a rolled dice combination during their turn and re-use it on a future turn instead of rolling fresh.

## Rules

### Saving a throw

- After any roll (1st, 2nd, or 3rd), the player may **stop** rolling and immediately score an available category. -The remaining number of throws in this turn are then saved for later use.
- It is legal to score before rolling at all, which records 0 points on a chosen category. In this case 3 rolls are saved.

### Using a saved throw

- After using all ordinary 3 throws in a turn the player may choose to **use a saved throw**. 
- Multiple saved throws can be used after each other in one single turn if the player has available saved throws left.
- In the end after using one or more saved throws in a turn, the player must always score a selected category.

### Limits and visibility

- A player may hold at most **2 saved throws** at any time.
- Saved throws are private — the computer cannot see the player's saved throws and vice versa.
- The computer AI is also allowed to save and use throws.

## UI considerations

- The player must be clearly informed of how many saved throws they have and their contents.
- The option to save a throw should be visually distinct from scoring.
