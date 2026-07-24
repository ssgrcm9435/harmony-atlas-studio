# Harmony Atlas Studio v2

A production-oriented interactive music-harmony application for composers, pianists, arrangers, producers, teachers, and theory students. It combines a functional chord map with a recursive **Harmony Universe** inspired by illustrated harmonic-network diagrams.

## What v2 adds

### Recursive Harmony Universe

- Contextual duplicate chords: the same chord symbol can appear in several branches with a different local function.
- One, two, or three recursive context levels.
- Local tonic clusters with dominant, subdominant, relative, mediant, supertonic, leading-tone, borrowed, substitution, and chromatic-mediant branches.
- Animated modulation links between tonal regions.
- Select any chord and use **Recenter harmony universe** to generate a new atlas around it.
- Deep mode generates approximately 200–250 contextual nodes, depending on enabled layers.

### Tonal and modal systems

The scale engine derives chords directly from each scale rather than relying only on hard-coded major/minor tables.

- Major / Ionian
- Natural minor / Aeolian
- Harmonic minor
- Melodic minor
- Dorian
- Phrygian
- Lydian
- Mixolydian
- Locrian
- Harmonic major
- Double harmonic major
- Neapolitan minor

### Chord vocabulary

- Triads: major, minor, diminished, augmented
- Seventh chords: major 7, dominant 7, minor 7, half-diminished 7, diminished 7, minor-major 7, augmented-major 7, altered-fifth sevenths
- Scale-derived 9th, 11th, and 13th structures with accurate altered extension labels
- Suspended, added-tone, sixth, extended, altered-dominant, and special classical sonorities in the theory catalog
- Enharmonic sharp/flat display
- Search aliases and compatible chord-scale suggestions

### Advanced harmonic layers

- Diatonic functional motion
- Secondary / applied dominants
- Leading-tone diminished sevenths
- Common-tone diminished sevenths
- Modal mixture and borrowed chords
- Tritone substitutions
- Related ii of subV
- Backdoor dominant cadence
- Chromatic mediants
- Neapolitan sixth
- Italian, French, and German augmented-sixth chords
- Relative and parallel key relationships
- Circle-of-fifths modulation
- Common-tone connections
- Global 12-key major/minor/dominant network

### Composition workflow

- Click a node to audition and inspect it.
- Double-click a node to add it to the progression.
- Edit chord duration from 0.25 to 16 beats.
- Rearrange, remove, loop, and play progressions.
- Automatic cadence classification.
- Common-tone continuity analysis.
- Voice-leading score.
- MIDI export.
- Project JSON export and import.
- Automatic local browser persistence.

### Inspector

- Roman numeral and local context
- Chord quality and interval formula
- Piano-key visualization
- Pitch classes and voiced MIDI notes
- Tension level
- Scale-derived extensions
- Compatible improvisation scales
- Search aliases
- Incoming approaches and outgoing destinations
- One-click universe recentering

## Technology

- Next.js 16 App Router
- React 19
- TypeScript
- React Flow / XYFlow
- Tone.js
- Zustand persistence
- Vitest
- ESLint
- GitHub Actions

## Run in GitHub Codespaces

```bash
npm install
npm run dev
```

Open forwarded port `3000`.

## Quality checks

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

## Render deployment

Create a **Web Service**, not a Static Site.

| Setting | Value |
|---|---|
| Runtime | Node |
| Branch | `main` |
| Root Directory | blank when `package.json` is at repository root |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Health Check | `/` |
| Node version | `22` |

After `npm install` generates `package-lock.json`, you may replace the build command with:

```text
npm ci && npm run build
```

## Update an existing repository from the ZIP

From the repository root:

```bash
unzip harmony-atlas-studio-v2.zip -d /tmp/harmony-v2
cp -a /tmp/harmony-v2/harmony-atlas-studio/. .
rm -rf /tmp/harmony-v2
npm install
npm run typecheck
npm run test
npm run build
git add .
git commit -m "Upgrade Harmony Atlas Studio to advanced harmony universe v2"
git push
```

## Important scope note

No finite application can encode every historical, cultural, microtonal, or analytical theory ever developed. This version provides a broad professional foundation covering mainstream common-practice tonal harmony, modal harmony, jazz substitutions, chromatic harmony, chord-scale theory, contextual recursive exploration, and composition tooling. The architecture is deliberately extensible for future additions such as microtonality, Neo-Riemannian transformations, figured bass, species counterpoint, set-class analysis, and MusicXML.

## License

MIT
