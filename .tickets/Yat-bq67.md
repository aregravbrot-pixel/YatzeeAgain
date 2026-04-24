---
id: Yat-bq67
status: closed
deps: [Yat-6o5s, Yat-27b6, Yat-331x]
links: []
created: 2026-04-24T15:36:36Z
type: task
priority: 2
assignee: Are Gravbrot
---
# UI wiring and game interactions

Implement ui.js connecting DOM to game state: dice click toggles keep, Roll button rolls non-kept dice, scorecard row click scores category (hover previews score), Use Saved Throw button spends a saved throw for extra roll. Render game state to DOM after every action.

## Acceptance Criteria

- Clicking a die toggles its kept state visually and in game state
- Roll button is disabled when 3 rolls used and no saved throws available
- Hovering an unused scorecard row shows preview score for current dice
- Clicking an unused scorecard row records the score and advances the turn
- Use Saved Throw button decrements saved count and grants one extra roll
- Player controls are disabled during the computer's turn
- After scoring, remaining rolls are added to saved-throws count

