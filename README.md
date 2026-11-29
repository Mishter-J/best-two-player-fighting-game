# best-two-player-fighting-game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Mishter-J/best-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Mishter-J/best-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Ember Duel is an original two-player fighting game for one keyboard: Vela, the Rooftop Runner, faces Bram, the Kiln Warden, in best-of-three rounds on a dusk rooftop. Each fighter has a fast short light attack, a slow long heavy attack, a meter-fed ember-shard projectile, a dash and a block, with hitstop, hit sparks and knockback on every clean hit. The move panel on screen prints every move's reach, total frames and damage, so the match-up can be learned while playing. All art is drawn with canvas shapes and all sound is synthesized with WebAudio — no assets, no network.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

To play, serve the `game/` folder with any static server and open it in a desktop browser, for example `python3 -m http.server -d game 8080`, then visit http://localhost:8080. Player 1 uses A/D/W/S plus F/G/H; player 2 uses the arrow keys plus comma, period and slash.

---

<sub>Entered on [make.fun](https://make.fun/?ref=j-explorer&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
