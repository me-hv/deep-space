# Deep Space

A professional 2D top-down arcade space shooter built with Phaser 3, TypeScript, and Vite.

---

## Technical Stack
- **Game Engine**: [Phaser 3](https://phaser.io/)
- **Bundler & Build Tool**: [Vite](https://vite.dev/)
- **Programming Language**: [TypeScript](https://www.typescriptlang.org/)
- **Code Quality**: [ESLint](https://eslint.org/) (Flat Config)
- **Code Formatting**: [Prettier](https://prettier.io/)

---

## Directory Structure
The project layout is built using clean architecture principles to separate core configurations, scene rendering, entities, UI components, and state managers.

```
deep-space/
├── eslint.config.js       # ESLint flat config
├── tsconfig.json          # TypeScript config (with @/* path alias)
├── vite.config.ts         # Vite bundler config (with @ path alias resolving to src/)
├── index.html             # Entry HTML container
├── package.json           # Scripts and dependencies
└── src/
    ├── main.ts            # Entry TypeScript file
    ├── style.css          # Core centering CSS layout
    ├── assets/            # Game assets folder
    │   ├── audio/         # Sound effects and music tracks
    │   ├── fonts/         # Game retro fonts
    │   ├── images/        # UI and static graphics
    │   ├── particles/     # Particle effect configurations
    │   └── sprites/       # Animated entity spritesheets
    ├── config/
    │   └── gameConfig.ts  # Phaser Game configuration (FIT scale, centring, 60fps, Arcade physics)
    ├── core/
    │   ├── AssetKeys.ts   # Safe enum/constants dictionary for loaded assets
    │   ├── Constants.ts   # Global numeric and styling constants
    │   ├── Game.ts        # Custom Game class subclassing Phaser.Game
    │   └── SceneKeys.ts   # Safe constants dictionary for scene routing
    ├── entities/          # Game objects/prefabs (Player, Enemy, Bullet, Boss, PowerUp)
    ├── managers/          # Central singletons (AudioManager, InputManager, SpawnManager, SaveManager)
    ├── scenes/            # Phaser Scene scripts
    │   ├── BaseScene.ts   # Custom parent scene containing reusable UI helpers and FPS counters
    │   ├── BootScene.ts   # Game booting scene
    │   ├── PreloadScene.ts# Loading scene with progress bar
    │   ├── MenuScene.ts   # Polished title screen menu
    │   └── GameScene.ts   # Active play scene with development HUD
    ├── systems/           # Component-level systems (CollisionSystem)
    ├── types/             # Shared TypeScript type definitions
    ├── ui/                # HUD overlay layouts and panels
    └── utils/             # Math and vector helper utilities
```

---

## Features
- **Scalable Structure**: Ready-to-go modules for modular systems, entities, and singletons.
- **Scene Lifecycle**: Fully operational, transition-faded scene routing:
  $$\text{BootScene} \longrightarrow \text{PreloadScene} \longrightarrow \text{MenuScene} \xrightarrow{\text{ENTER}} \text{GameScene}$$
- **Polished Main Menu**: Retro-styled stylized title, blinking instructions prompt, and versioning banner.
- **Development Tooling**: Active, development-only FPS statistics counter in top corner.
- **Path Aliasing**: Avoid deep relative imports by importing from `@/scenes/...` or `@/core/...`.
- **Responsive Scaling**: Automatically fits to `1280x720` resolution and centers inside any browser window size.

---

## Development Setup

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Installation
Install all dependencies:
```bash
npm install
```

### 3. Run Development Server
Launches the local Vite server on `http://localhost:3000` and opens in the browser:
```bash
npm run dev
```

### 4. Build Production Bundle
Compiles TypeScript and bundles source assets into the `dist/` directory:
```bash
npm run build
```

### 5. Code Quality Check (Linter)
Validate code formatting and type safety requirements:
```bash
npm run lint
```

### 6. Code Formatting (Prettier)
Auto-format all TypeScript source files:
```bash
npm run format
```

---

## Controls
- **Main Menu**: Press `ENTER` to launch the game.
- **Gameplay**: *To be implemented in Phase 2*.

---

## Project Roadmap
1. **Phase 1: Project Foundation** (Current) - Vite setup, config setup, directory structure, path aliases, base scene inheritance, flow routing, ESLint/Prettier rules, and README.
2. **Phase 2: Player & Controls** - Player sprite, keyboard input mapping, screen boundary constraints, speed adjustments, and basic movement.
3. **Phase 3: Enemies & Combat** - Enemy spawners, weapon shooting mechanics, health pools, collision damage, and score tracking.
4. **Phase 4: Audio & Polish** - Background audio manager, shooting sound effects, particle engines (thrusters, explosions), game over overlay, settings menu, and high scores.
