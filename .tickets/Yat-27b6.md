---
id: Yat-27b6
status: closed
deps: [Yat-xj74, Yat-331x]
links: []
created: 2026-04-24T15:36:02Z
type: task
priority: 1
assignee: Are Gravbrot
---
# Game state and turn management

Implement gameState.js managing full game lifecycle: whose turn it is, rolls remaining, current dice, scores for both players, saved-throws counts, turn transitions, and end-of-game detection.

## Acceptance Criteria

- Turn starts with 3 rolls available
- Scoring a category ends the turn and switches to the other player
- Scoring before roll 3: remaining rolls are added to saved-throws count
- After roll 3, player can spend a saved throw for an extra roll (decrements count)
- Game ends when all categories filled for both players
- Winner is determined by highest total score
- All covered by unit tests

