# Geekhan Portfolio

Personal website and portfolio of **Gökhan Tekyıldırım** (`geekhan.com`) — medical intern, neurosurgery enthusiast, and software developer.

## Highlights

- **Interactive WebGL2 Nervous System:** Engraved anatomical rendering of an open-licensed MRI cerebrum (`public/anatomy/brain.bin`), folded cerebellum, brainstem, and scroll-triggered branching spinal nerve networks with traveling synaptic impulses, adaptive FPS, context-loss recovery, and static fallback (`print.webp`).
- **Bilingual (TR / EN) & Light / Dark Themes:** Zero-flash theme switching, full Turkish and English support, keyboard-accessible 3D rotation, and print stylesheet.
- **Lean SSR Architecture:** Built with TanStack Start, TanStack Router, React 19, Vite, Nitro (`node-server`), self-hosted `@fontsource` typography, and minimal runtime dependencies.

## Development

```bash
npm install
npm run dev
```

### Verification

```bash
npx tsc --noEmit -p .
npm test
NITRO_PRESET=node-server npm run build
```

## Self-Hosting with Docker

```bash
cp .env.example .env
docker compose up -d --build
```

The multi-stage `Dockerfile` builds with `NITRO_PRESET=node-server` and runs the standalone Node server on port `6677`.

## Attribution

- Cortical surface geometry (`public/anatomy/brain.bin`) is derived from open-licensed MRI data ([Losses/open-brain](https://github.com/Losses/open-brain)); license terms are included in [`public/anatomy/LICENSE.txt`](public/anatomy/LICENSE.txt).
