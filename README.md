# <img src="public/favicon.svg" alt="" width="32" height="32"> Geekhan Portfolio

Personal website and portfolio of **Gökhan Tekyıldırım** (`geekhan.com`) — medical intern, neurosurgery enthusiast, and software developer — for anyone who wants to know the work and get in touch.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
  <img src="docs/images/home-light.webp" alt="Home page: the name and a short introduction beside an engraved 3D brain, cerebellum and brainstem with labels, and spinal nerves below">
</picture>

## Features

- **Interactive WebGL2 Nervous System:** Engraved anatomical rendering of an open-licensed MRI cerebrum (`public/anatomy/brain.bin`), folded cerebellum, brainstem, and scroll-triggered branching spinal nerve networks with traveling synaptic impulses, adaptive FPS, context-loss recovery, and static fallback (`print.webp`).
- **Bilingual (TR / EN) & Light / Dark Themes:** Zero-flash theme switching, full Turkish and English support, keyboard-accessible 3D rotation, and print stylesheet.
- **Readable by agents:** `/llms.txt`, Markdown versions of the pages for requests with `Accept: text/markdown`, an API catalog under `/.well-known/`, and an MCP endpoint at `/mcp`.
- **Lean SSR Architecture:** Built with TanStack Start, TanStack Router, React 19, Vite, Nitro (`node-server`), self-hosted `@fontsource` typography, and minimal runtime dependencies.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/images/spinal-cord.webp" alt="Scrolled home page: project list on the left, spinal cord with branching nerve roots on the right"></td>
    <td width="50%"><img src="docs/images/lumbar-plexus-dark.webp" alt="Dark theme: nerve roots fanning out into the lumbar plexus next to the project list"></td>
  </tr>
  <tr>
    <td align="center">Spinal cord and nerve roots, drawn as the page scrolls</td>
    <td align="center">Lumbar plexus in the dark theme</td>
  </tr>
  <tr>
    <td><img src="docs/images/projects.webp" alt="Projects page listing BeyinMaketi, SivasYemek and TelegramDrive with descriptions and links"></td>
    <td><img src="docs/images/home-turkish.webp" alt="Turkish home page with anatomy labels Beyin, Beyincik and Beyin sapı"></td>
  </tr>
  <tr>
    <td align="center">Projects</td>
    <td align="center">Turkish version</td>
  </tr>
  <tr>
    <td align="center" colspan="2"><img src="docs/images/phone.webp" alt="Home page on a phone: centered introduction above the labelled 3D brain" width="300"></td>
  </tr>
  <tr>
    <td align="center" colspan="2">Phone layout</td>
  </tr>
</table>

## Development

Dependencies are locked with [Bun](https://bun.sh) (`bun.lock`).

```bash
bun install
bun run dev
```

### Verification

The `image` workflow runs the type check, lint and tests before it builds the container image.

```bash
bunx tsc --noEmit -p .
bun run lint
bun run test
NITRO_PRESET=node-server bun run build
```

## Self-Hosting with Docker

`docker-compose.yml` joins an external network named `traefik-proxy`; create it once if it does not exist.

```bash
cp .env.example .env
docker network create traefik-proxy
docker compose up -d --build
```

The multi-stage `Dockerfile` builds with `NITRO_PRESET=node-server` and runs the standalone Node server on port `6677`. The port is published on `127.0.0.1` by default; see [`.env.example`](.env.example) to change it.

## Attribution

- Cortical surface geometry (`public/anatomy/brain.bin`) is derived from open-licensed MRI data ([Losses/open-brain](https://github.com/Losses/open-brain)); license terms are included in [`public/anatomy/LICENSE.txt`](public/anatomy/LICENSE.txt).
