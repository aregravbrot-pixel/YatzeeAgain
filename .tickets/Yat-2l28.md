---
id: Yat-2l28
status: closed
deps: [Yat-27b6, Yat-331x]
links: []
created: 2026-04-24T15:36:18Z
type: task
priority: 2
assignee: Are Gravbrot
---
# Computer AI

Implement computerAI.js with a greedy strategy: decide which dice to keep after each roll, when to stop rolling early, which category to score, and whether to save remaining throws.

## Acceptance Criteria

- Keeps dice that contribute to the highest-expected-value combination given open categories
- Stops rolling early when current dice already yield a high-value open category
- Selects category that maximises overall game outcome (avoids scratching high-value categories early)
- Saves throws when combination is strong but no good open category exists
- Does not need to be optimal — must avoid obviously bad moves

