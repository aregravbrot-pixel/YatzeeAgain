---
id: REQ-003
title: Saved Throws
status: ready
priority: medium
---

## Overview

The player may stop early (before using all 3 throws) and score a category with the current dice. In that case the remaining number of 
throws are saved (added to the saved-throws count)

## Rules

### Saving a throw

- After any roll (1st, 2nd, or 3rd), the player may **stop** rolling and immediately score an available category. -The remaining number of throws in this turn are then saved for later use.
- It is legal to score before rolling at all, which records 0 points on a chosen category. In this case 3 rolls are saved.

### Using a saved throw

- After using all ordinary 3 throws in a turn the player may choose to **use a saved throw**. Each saved throw spent grants one additional roll.
- Multiple saved throws can be used after each other in one single turn if the player has available saved throws left.
- In the end after using one or more saved throws in a turn, the player must always score a selected category.

### Limits and visibility

- There is no cap on the saved-throws count — it can accumulate without limit.
- Saved throw counts are public — the computer may see the player's saved throw count and vice versa.
- The computer AI is also allowed to save and use throws.

## UI considerations

- The player must be clearly informed of current saved throw count
