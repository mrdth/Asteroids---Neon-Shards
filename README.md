# 🚀 Asteroids: Neon Shards

**Rift Run** is the arcade survival mode for Asteroids: Neon Shards. Clear asteroid sectors, scoop up their shards and fit a new module between waves. Each completed run can set a local high score.

- **Phase dash** turns your ship into a battering ram for a split second. Time it to break through rocks or cross a rift beam.
- **Shard streaks** multiply points from pickups and destroyed rocks. Every 12 shards collected outside Overdrive trigger a burst of faster, stronger fire.
- **Module drafts** let you install twin bolts, a stronger salvage magnet, a faster dash or hotter shots. Repair foam restores hull.
- **Rift beams and volatile cores** change how you navigate later sectors. Leave the marked lane before it fires and break gold-ringed rocks to damage nearby debris.

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) (v20.19+ recommended)
- Modern web browser with ES6+ support

### Installation & Development

```bash
# Clone the repository
git clone <repository-url>
cd "Asteroids - Neon Shards"

# Install dependencies
npm install

# Start development server
npm run dev-nolog
```

The game will be available at `http://localhost:8080`

### Production Build

```bash
# Create optimized build
npm run build-nolog

# The built game will be in the `dist` folder
```

## 🎮 How to Play

| Input | Action |
| --- | --- |
| W or ↑ | Thrust |
| A/D or ←/→ | Turn |
| Space, S or ↓ | Fire |
| Shift | Phase dash |
| 1–3 or click a card | Equip a module |
| P or Esc | Pause or resume |
| M | Toggle sound |
| Enter | Launch or retry |

Salvage as many shards as you can before they fade. Clearing the last rock gives you a brief cleanup window before the next module draft. Your streak resets when you take a hit or go 2.9 seconds without a pickup.

See [Rift Run gameplay](docs/design/rift-run.md) for scoring, hazards and upgrade rules.

## 🏗️ Project Structure

```
src/
├── config/           # Game balance and configuration
│   └── balance.ts    # Tunable game parameters
├── core/             # Core game systems
│   └── Game.ts       # Main game configuration
├── scenes/           # Phaser game scenes
│   └── GameScene.ts  # Main gameplay scene
├── gameobjects/      # Game entity classes
│   ├── PlayerShip.ts # Player-controlled ship
│   ├── Asteroid.ts   # Destructible asteroid objects
│   └── Bullet.ts     # Weapon projectiles
├── systems/          # Modular game systems
│   ├── InputSystem.ts        # Input handling
│   ├── WeaponSystem.ts       # Weapon firing mechanics
│   ├── BulletManager.ts      # Bullet lifecycle management
│   ├── AsteroidManager.ts    # Asteroid spawning and physics
│   └── AsteroidSpawner.ts    # Wave-based asteroid generation
└── utils/            # Utility functions
    ├── MathUtils.ts     # Mathematical helpers
    ├── ObjectPool.ts    # Performance optimization
    ├── ScreenWrap.ts    # Boundary wrapping logic
    └── Timer.ts         # High-precision timing
```

## 🎨 Design Philosophy

### Core Design Pillars

1. **Player-First Fun** - Every decision prioritizes immediate enjoyment
2. **Replayability Through Progression** - Meaningful upgrades drive long-term engagement
3. **Distinct Aesthetic Identity** - Vaporwave style sets it apart from classic Asteroids
4. **Lean Scope, High Polish** - Focused feature set with exceptional execution
5. **Performance Excellence** - Smooth 60 FPS gameplay on all target platforms

## 🔧 Technical Details

### Technology Stack

- **Engine:** Phaser 3.70+ (Arcade Physics)
- **Language:** TypeScript 5.0+ (strict mode)
- **Build Tool:** Vite 6.3+ (ES modules, hot reload)
- **Code Quality:** ESLint + Prettier + Husky
- **Testing:** Vitest for unit tests
- **Performance:** Object pooling, texture atlases, optimized collision detection

### Performance Targets

- 🎯 **Frame Rate:** 60 FPS sustained on desktop and mid-range mobile
- ⚡ **Load Time:** <3 seconds initial boot
- 💾 **Memory Usage:** <200MB peak memory consumption
- 🔄 **Input Latency:** <100ms response time for all controls

### Architecture Highlights

- **Modular Systems** - Each game system is independent and testable
- **Object Pooling** - Prevents garbage collection hitches during intense gameplay
- **Event-Driven Communication** - Loose coupling between systems via Phaser events
- **Data-Driven Balance** - All game parameters externalized to config files

## 🧪 Testing

### Running Tests

```bash
npm run test:run
npm exec -- tsc --noEmit
```

### Test Coverage Goals

- **Systems Logic:** >90% coverage for game systems and mechanics
- **Integration Testing:** Full scene and system interaction validation
- **Performance Testing:** Frame rate and memory usage validation
- **Manual Testing:** Gameplay feel and balance validation

## 📋 Development Scripts

| Command              | Description                        |
| -------------------- | ---------------------------------- |
| `npm run dev`        | Development server with hot reload |
| `npm run build`      | Production build with optimization |
| `npm run lint`       | ESLint code quality checking       |
| `npm run lint:fix`   | Auto-fix linting issues            |
| `npm test`           | Run unit test suite                |

## 🎯 Project Goals

### Technical Validation

- Prove Phaser 3 + TypeScript can deliver console-quality web games
- Demonstrate effective object pooling and performance optimization
- Validate event-driven architecture for complex game systems

### Game Design Validation

- Modernize classic arcade mechanics for contemporary audiences
- Balance immediate fun with long-term progression hooks
- Create distinctive aesthetic identity within established genre

### Development Process Validation

- Test BMAD (story-driven development) methodology on real project
- Validate AI-assisted development workflow for game creation
- Demonstrate comprehensive documentation driving implementation

## 🤝 Contributing

This project uses a story-driven development approach with comprehensive documentation:

1. **Game Design Document** - `docs/design/game-design-doc.md`
2. **Technical Architecture** - `docs/architecture/game-architecture.md`
3. **Development Stories** - `docs/stories/` (implementation-ready feature specifications)

### Development Workflow

1. Review existing stories in `docs/stories/`
2. Implement features according to story specifications
3. Run tests to validate implementation
4. Update documentation with any deviations

## 📜 License

[Add appropriate license information]

## 🙏 Acknowledgments

- **Phaser Community** - Excellent game engine and documentation
- **Vaporwave Artists** - Aesthetic inspiration for visual design
- **Classic Asteroids** - Timeless gameplay foundation
- **Roguelite Genre** - Progression mechanics inspiration

---

**Built with ❤️ using Phaser 3, TypeScript, and modern web technologies**

_For the love of retro gaming and neon aesthetics_ ✨
