---
id: Yat-331x
status: closed
deps: [Yat-xj74]
links: []
created: 2026-04-24T15:35:45Z
type: task
priority: 1
assignee: Are Gravbrot
---
# Scoring engine

Implement scoring.js with all 18 Maxi Yatzy categories (upper + lower section), best-combination selection, and upper-section bonus calculation. Pure logic, no DOM.

## Acceptance Criteria

- All upper section categories score sum of matching faces
- All lower section categories score correctly per spec (REQ-002)
- When multiple combinations qualify, the highest-scoring one is used
- Upper bonus: +50 when upper total >= 63
- Scratching (non-matching category) returns 0
- All covered by unit tests

