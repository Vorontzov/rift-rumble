# Rift Rumble: Portal Panic

An original two-player platform fighter for the browser, rendered with HTML5 Canvas. All fighters, arenas, effects, music, and sound effects are drawn or synthesized in code.

## Play in your browser

[Play Rift Rumble](https://rift-rumble-portal-panic.vorontzov.chatgpt.site) on desktop or iPad. No download needed. The control buttons show their matching keys during play.

## Run from source

Requires Node.js 18 or newer. No package installation is needed.

```sh
npm run dev
```

Open http://localhost:3000. Set the `PORT` environment variable to use a different port.

For a standalone copy, run `npm run build` and open `dist/index.html` directly in your browser.

## Play

Quick Battle jumps straight into a match. Use Versus CPU to select an opponent and set the difficulty, Local Multiplayer for shared-keyboard play, or Training for an unlimited-stock dummy. Tournament is a four-round run with a trophy for clearing it. The selected arena is the first stop in a tournament.

| Action | Player 1 | Player 2 |
| --- | --- | --- |
| Move | A / D | Left / Right |
| Jump or double jump | W | Up |
| Drop through upper platforms | Q | N |
| Normal or aerial attack | Tap Space or F | J |
| Super attack | Hold Space or G | K |
| Shield | S | L |
| Dodge | S + direction | L + direction |
| Ultimate at full meter | Hold Down for two seconds | J + K |

Press Esc to pause. In solo modes, Left and Right also move, and Up also jumps. On-screen controls are visible by default on iPad and desktop. The arena and control pads fit the visible screen during a match. You can hide the pads in Settings. Portal Panic can be turned off for competitive matches.

## Verify

```sh
npm test
```

The tests exercise movement and defense for both players, melee and aerial attacks, all 16 specials and ultimates, physical ring-outs and a CPU match result, the training dummy, and all six Portal Panic warnings and activations. A simulated DOM test also drives fighter and stage selection, keyboard input, pause, and the victory dialog through the application entry point.
