# ClipForge

AI-powered video clipping platform that transforms long-form videos into viral short-form clips.

## Features

- **Hybrid AI Pipeline** — Fast mode (1 LLM call) or Thorough mode (multi-step with collections)
- **Multi-Provider LLM** — OpenAI, Anthropic Claude, Google Gemini, Ollama
- **Auto-Transcription** — AssemblyAI with word-level timestamps
- **Face-Aware Cropping** — Vertical 9:16 output centered on faces
- **Virality Scoring** — 4-component scoring (hook, engagement, value, shareability)
- **Caption Templates** — 10 templates with animations (karaoke, pop, fade, bounce)
- **Clip Editing** — Trim, split, merge, effects, export presets
- **Collections** — AI-powered thematic clip grouping
- **B-roll Integration** — Pexels API stock footage overlay
- **Real-Time Progress** — Server-Sent Events for live updates
- **Export Presets** — TikTok, Instagram Reels, YouTube Shorts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS + TypeScript |
| Task Queue | BullMQ + Redis |
| Database | PostgreSQL + Prisma |
| Frontend | React 19 + Vite + TypeScript |
| State | Zustand + React Query |
| Forms | React Hook Form + Zod |
| UI | ShadCN + Tailwind CSS |
| Video | FFmpeg + MediaPipe |
| LLM | OpenAI / Anthropic / Google SDKs |

## Quick Start

### Development (Docker for infra only)

```bash
# Start PostgreSQL + Redis
docker compose -f docker-compose.dev.yml up -d

# Backend
cd backend
cp .env.example .env  # Edit with your API keys
npm install
npx prisma migrate dev
npm run start:dev

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

### Production (Full Docker)

```bash
cp backend/.env.example backend/.env  # Edit with your API keys
docker compose up -d --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Docs: http://localhost:3001/api/docs

## Project Structure

```
clipforge/
├── backend/          # NestJS API + BullMQ worker
├── frontend/         # React + Vite SPA
├── shared/           # Shared TypeScript types
├── docker-compose.yml
└── docker-compose.dev.yml
```

## Environment Variables

See `backend/.env.example` for all configuration options.

**Required:**
- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_HOST` / `REDIS_PORT` — Redis connection
- `LLM_PROVIDER` — `openai`, `anthropic`, or `google`
- At least one LLM API key
- `ASSEMBLYAI_API_KEY` — For auto-transcription

**Optional:**
- `PEXELS_API_KEY` — For B-roll integration
