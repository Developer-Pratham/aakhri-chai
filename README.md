<p align="center">
  <img src="docs/cover.jpg" alt="A woman in a red shawl. Subtitle: Uska naam kabhi mat poochhna (Never ask her name)" width="100%">
</p>

<h1 align="center">Aakhri Chai</h1>

<p align="center"><b>Every night, the same customer comes to his chai stall.</b><br>
A first-person horror story set in a small Indian village. Free, in your browser.</p>

<p align="center"><b><a href="https://aakhri-chai.pages.dev/">▶ Play the game</a></b><br>
PC only (keyboard + mouse) · Headphones on · Lights off</p>

---

Raghu comes back to his village to reopen his father's roadside chai stall. By day he makes chai and listens to
the village gossip. By night, a woman in a red shawl comes for one cup. There are three rules:

1. Never let the lantern go out.
2. Never ask her name.
3. When she walks back to the forest, don't follow her.

- **6 chapters, 3 different endings**
- Text in **Hinglish or English**
- No download, no sign-up

| | |
|---|---|
| ![The village road and the chai stall by day](docs/gaon.jpg) | ![Making chai at the stall](docs/chai.jpg) |
| **By day:** the stall, the road, the village | **Your job:** milk, patti, sugar, boil, pour, serve |

![A line of small clay lamps leading up a dark village lane](docs/raat.jpg)

## Controls

| Key | What it does |
|---|---|
| W A S D | Walk |
| Mouse | Look around |
| E | Use things, move the talk forward |
| Left click | Make chai, light the lantern |
| 1 / 2 | Answer when the story gives you a choice |
| Esc | Pause: language, graphics, sound, full screen |

The game shows any other key at the moment you need it.

## How it's made

It's plain **JavaScript** and **[Three.js](https://threejs.org)** (r149). There is no game engine and no build step.

- **The village is made in code.** Houses, trees, the road and the stall are built from simple shapes, and most
  textures are drawn on a canvas when the game starts.
- **The people** start from the free MakeHuman body. Python scripts in `tools/` shape the faces, fit the clothes and
  pack each person into about 0.5 MB. The game loads each one only when a chapter needs them.
- **It's kept light.** About 1,400 still pieces of the village are joined into about 130, and the forest's trees are
  drawn together instead of one by one. If a PC is slow, the game lowers its own graphics step by step.
- **Most sounds are made live** with the Web Audio API: footsteps, crickets, boiling chai, the heartbeat. Only three
  short clips are recorded files.
- **The cutscenes run on game time**, not on a real clock, so a slow computer never cuts a scene short.

I directed the story, the scenes and the scares, and used AI as my coding partner.

## Run it on your computer

Download or clone this repo and open `index.html` in Chrome or Edge. That's all.

## What's in the folders

```
index.html, style.css    the page, menus and subtitles
js/
  main.js                loading, title screen, pause, the game loop
  world.js               the village: map, walls, things you can touch
  player.js              walking, looking, the camera
  chai.js                running the stall and making chai
  people.js, raahgir.js  the characters, and how villagers come and go
  story.js               tasks and dialogue
  chapter0.js to 5       the six chapters (spoilers!)
  horror.js, ghost.js    the scares, and how she looks
  film.js                the night look: colour, glow, grain, fog
  sound.js               the sounds
  lang.js                Hinglish / English
assets/                  packed characters, logo, three sound clips
lib/                     Three.js and a QR code maker
tools/                   Python scripts that build the characters
```

## Credits

- [Three.js](https://threejs.org) (MIT)
- [QR Code Generator for JavaScript](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT)
- [MakeHuman](http://www.makehumancommunity.org) base body (CC0)
- ["Horror Tension Reverse"](https://freesound.org/people/djdust/sounds/333668/) by DjDust, Freesound (CC0)
- ["Distorted female and male laughter"](https://freesound.org/people/rydra_wong/sounds/718345/) by rydra_wong, Freesound (CC0)

## Using this project

You're welcome to read the code and learn from it. The story, characters and game are © 2026 Pratham Maan Yadav,
so please ask me before you copy or re-upload the game.

---

<p align="center">Made by <b>Pratham</b> in Varanasi</p>
