# G0224 Billiards Bank

G0224 Billiards Bank is a browser-based 2D billiards game built with HTML, CSS, vanilla JavaScript, and the HTML5 Canvas. Aim, control your shot power, and use the table cushions to pocket targets across five progressively challenging levels.

## Objective

Pocket every target ball in the current level before the countdown reaches zero. Earn points for pocketed targets and complete levels to unlock the next challenge. Later levels add moving obstacles and hazards; the precision and championship levels also limit the number of shots.

## How to Play

1. Open the game and choose an available level. Locked levels become available as you complete earlier levels.
2. Select **Start Level** to begin.
3. Aim the cue ball toward the targets. Use the visible guideline to plan direct shots and bank shots off the cushions.
4. Pocket all targets before time runs out. Watch the HUD for your level, remaining time, score, targets left, and—where applicable—shots remaining.
5. Complete a level to unlock the next one. You can replay levels that are already unlocked.

## Mouse Controls

- **Move the mouse over the table** to aim the cue ball and show the aiming guideline.
- **Click and hold on the table**, then drag to set shot power. Drag farther to increase the power meter.
- **Release the mouse button** to shoot in the aimed direction.
- Wait for all balls to stop before taking another shot.

Use the on-screen controls to pause or resume, restart the current level, and toggle background music.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas for rendering the table, balls, and gameplay

The project uses no JavaScript framework or build step.

## Installation

Clone the repository or download the project files:

```bash
git clone https://github.com/selvakkumar115/G0224-BILLIARDS-BANK.git
cd G0224-BILLIARDS-BANK
```

There are no packages to install and no build process to run.

## Run the Game

1. Download or clone the project.
2. Open `index.html` in a modern web browser.
3. Choose a level and start playing.

No dependency installation or compilation is required.

## Game Features

- Canvas-based 2D billiards table with cue-ball and target-ball collisions.
- Cushion rebounds for direct and bank shots.
- Mouse aiming with a visible guideline and adjustable shot power.
- Pocket detection, target removal, and an on-screen score and target counter.
- Countdown timer, level status, and a HUD for current progress.
- Five increasingly challenging levels with moving obstacles and hazards.
- Level selection, completion and game-over screens, and progression-based unlocking.
- Pause, resume, current-level restart, collision and pocket sound effects, and optional background music.
- Responsive page layout for modern browsers.

## Levels

| Level | Name | Targets | Time limit | Challenge |
| --- | --- | ---: | ---: | --- |
| 1 | Billiards Basics | 5 | 2:00 | Beginner-friendly target layout and simple bank shots. |
| 2 | Moving Geometry | 6 | 1:15 | Two moving bumpers and more demanding bank angles. |
| 3 | Advanced Bank Shots | 8 | 1:05 | Complex target positions and three moving obstacles. |
| 4 | Precision Challenge | 6 | 1:00 | Narrow target positions, two moving hazards, and an 8-shot limit. |
| 5 | Final Championship | 10 | 0:50 | The hardest layouts, four moving hazards, and an 11-shot limit. |

## Scoring System

- Each target ball pocketed is worth **100 points**.
- The score updates as targets are pocketed and is displayed in the HUD.
- The score is for the current level; starting or restarting a level resets it.
- Pocket every target in a level to complete it.

## Timer and Level Progression

- The countdown starts when you start a level and pauses when gameplay is paused.
- Running out of time ends the current attempt. Levels 4 and 5 also end when their shot limits are exhausted.
- Completing a level unlocks the next level. Previously unlocked levels remain available to replay.
- Level unlock progress is saved in browser storage, so it can persist between visits in the same browser.
- The HUD shows the current level, remaining time, score, targets left, and the shot limit where applicable.

## Project Structure

```text
G0224-BILLIARDS-BANK/
├── index.html   # Game page and interface
├── style.css    # Layout, styling, and responsive rules
├── game.js      # Canvas rendering, physics, levels, and game logic
└── README.md    # Project documentation
```

## Future Improvements

Possible future enhancements include:

- Add dedicated touch controls and further refine small-screen layouts.
- Add keyboard controls and optional control remapping.
- Add more sound options, such as separate volume controls for effects and music.
- Add local best-score tracking and additional challenge modes.
- Add more visual effects and accessibility options.
