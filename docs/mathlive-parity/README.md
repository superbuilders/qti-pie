# MathLive 0.105.3 → 0.111.4 parity

The evidence for moving plate's MathLive to 0.111.4 with the AlphaTest player, so one keystroke sequence gives one
LaTeX in both. The player's session ran it in headless Chrome on 2026-12-08, over both the player's and plate's field
settings and keyboards: every keycap alone and around digits and arrows, the templates filled every way, about 55
named sequences, and 3,000 seeded random sequences.

- `summary.txt`: the method, the classes of difference (A–G) with counts and examples.
- `classified.json`: every difference with its class, its re-runs and the first step where the versions part.

The common path is identical, with no round-trip difference over about 5,900 values. The differences are upstream
fixes (MathLive #2558, #2732/#2957, #2572, #2146) and 0.105.3 dropping a key typed right after a tap on the field.
The raw runs and the harness stayed with the player's session.
