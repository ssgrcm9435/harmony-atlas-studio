# Harmony Atlas Studio

A professional interactive harmony map and composition workspace built for composers, pianists, arrangers, producers, and music-theory learners.

The application turns tonal harmony into a navigable graph. Chords are nodes, functional tendencies are directed paths, and dominant resolutions, modal mixture, chromatic mediants, and common-tone relationships can be explored visually and heard immediately.

## Core capabilities

- Interactive React Flow harmony graph with pan, zoom, drag, minimap, and responsive mobile controls
- Major, natural minor, Dorian, and Mixolydian tonal spaces in all 12 keys
- Triad and seventh-chord maps
- Secondary/applied dominants (`V7/ii`, `V7/V`, and related targets)
- Parallel-mode borrowed chords and chromatic-mediant expansion
- Optional common-tone analytical links
- Web Audio chord audition through Tone.js
- Chord inspector with Roman numeral, function, formula, tension, note names, and keyboard visualization
- Suggested next chords derived from graph edges
- Persistent progression builder with local storage
- Tempo, loop playback, reordering, removal, and clearing
- Voice-leading score
- Standard MIDI File export and JSON export
- Light and dark appearance
- Keyboard command palette (`Ctrl/⌘ + K`)
- Codespaces devcontainer, automated tests, linting, type checking, and GitHub Actions CI

## GitHub Codespaces: fastest start

1. Create a new empty GitHub repository.
2. Upload every file and folder from this ZIP to the repository root.
3. Commit the files to `main`.
4. Open **Code → Codespaces → Create codespace on main**.
5. The devcontainer automatically runs `npm install`.
6. In the Codespaces terminal, run:

```bash
npm run dev
```

Open the forwarded port `3000` when Codespaces prompts you.

## Standard installation

```bash
npm install
npm run dev
```

Production validation:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm start
```

## Interaction model

- **Click a chord node:** select, audition, and inspect it.
- **Double-click a chord node:** append it to the progression timeline.
- **Drag the canvas:** pan through the atlas.
- **Scroll or pinch:** zoom.
- **Ctrl/⌘ + K:** search by chord symbol, Roman numeral, function, or source.
- **Explorer panel:** choose key, mode, notation, graph depth, and analytical layers.
- **Inspector panel:** review the selected chord and its strongest destinations.
- **Bottom timeline:** play, loop, reorder, export, and evaluate voice leading.

## Architecture

```text
app/                    Next.js App Router entry points and global design system
components/studio/      Workspace UI, graph, panels, timeline, dialogs
lib/music/              Theory engine, graph generator, voice leading, MIDI writer
lib/audio/              Browser audio engine
lib/store.ts            Persistent Zustand application state
tests/                  Music-theory unit tests
.devcontainer/          GitHub Codespaces development environment
.github/workflows/      CI pipeline
```

The project is frontend-only and does not require API keys, a database, or private environment variables. User settings and progressions are saved in browser local storage.

## Theory model

The graph is generated algorithmically from the selected tonic and mode. The core layer contains seven diatonic chords. The Composer layer adds applied dominants and parallel-mode mixture. The Atlas layer adds chromatic mediants and optional common-tone edges.

The graph is designed as a compositional aid rather than a claim that only one continuation is valid. Harmony is contextual; the arrows represent useful functional tendencies and smooth pathways, not rigid rules.

## Deployment

The application can be deployed to Vercel or any Node hosting service that supports Next.js 16.

Typical Node deployment commands:

```text
Build command: npm install && npm run build
Start command: npm start
Port: 3000
```

## License

MIT License. Copyright © 2026 Aung Phone Myat.
