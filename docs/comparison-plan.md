# AutoClip vs SupoClip: Analysis & New Project Design

## Context

Comparison of two AI video clipping projects to understand their architecture, flow, logic, and tech choices - then design a new improved project using **NestJS + React + Vite + Zustand + Prisma + PostgreSQL + react-hook-form + zod + react-query + ShadCN + TypeScript**.

---

## 1. Side-by-Side Comparison

| Dimension | AutoClip | SupoClip |
|-----------|----------|----------|
| **Purpose** | AI video analysis → highlight extraction → themed collections | Long video → viral short-form clips (TikTok, Reels, Shorts) |
| **Input** | Video file + SRT subtitle file | YouTube URL or video upload (auto-transcribes) |
| **Output** | Horizontal clips grouped into themed collections | Vertical 9:16 clips with face-centered cropping + styled subtitles |
| **Backend** | FastAPI (Python, sync-heavy) | FastAPI (Python, async-first) |
| **Task Queue** | Celery + Redis (heavyweight, 3 processes) | ARQ + Redis (lightweight, 1 async process) |
| **Database** | SQLite default + SQLAlchemy ORM | PostgreSQL + asyncpg (raw SQL) |
| **Frontend** | React 18 + Vite + Zustand + Ant Design v5 | Next.js 15 + React 19 + Tailwind v4 + ShadCN |
| **LLM** | Alibaba Qwen only (single provider) | Multi-provider via Pydantic AI (OpenAI, Google, Anthropic, Ollama) |
| **Transcription** | Requires pre-existing SRT file | AssemblyAI API (auto, word-level timestamps) |
| **Video Processing** | FFmpeg + OpenCV (horizontal only) | MoviePy + FFmpeg + OpenCV + MediaPipe (vertical 9:16) |
| **Platform Support** | YouTube + Bilibili (download + upload) | YouTube only (Apify + yt-dlp) |
| **Progress** | Redis pub/sub → frontend polls | Redis pub/sub → SSE (real-time push) |
| **Auth / Billing** | None | Better Auth + Stripe |
| **Testing** | pytest (unit only) | pytest + Vitest + Playwright (full stack) |

---

## 2. Flow & Logic Comparison

### AutoClip: 6-Step Sequential Pipeline (4-5 LLM calls per video)

```
Video + SRT → Celery Worker → 6-step pipeline:

Step 1: OUTLINE EXTRACTION
  Parse SRT → chunk by ~30 min intervals → LLM per chunk → extract topics
  Output: [{title, subtopics[], chunk_index}]

Step 2: TIMELINE GENERATION  
  Map outline topics → timestamps → LLM identifies key moments
  Output: [{topic, start, end, events[]}]

Step 3: SCORING
  Batch clips by chunk → LLM scores each (single float 0-1)
  Filter by MIN_SCORE_THRESHOLD
  Output: [{clip, final_score, reason}]

Step 4: TITLE GENERATION
  LLM generates catchy title per clip
  Output: [{clip, generated_title}]

Step 5: CLUSTERING (unique to AutoClip)
  Pre-cluster by keyword dictionary (8 themes: finance, career, social...)
  LLM refines clusters → fallback to keywords if LLM fails
  Output: [{collection_title, summary, clip_ids[]}]

Step 6: VIDEO EXTRACTION
  FFmpeg cuts video at segment boundaries → horizontal MP4 files
```

**Key logic**: Multiple LLM calls give fine-grained control. Category-specific prompts (knowledge, business, speech, entertainment) tailor AI behavior. Clustering with keyword fallback ensures robustness.

### SupoClip: Single-Analysis Pipeline (1 LLM call per video)

```
YouTube URL / Upload → ARQ Worker → pipeline:

TRANSCRIPTION (AssemblyAI)
  Auto-transcribe → word-level timestamps + speaker diarization
  Cache result with SHA256 key
  Output: {words[], utterances[], text}

AI ANALYSIS (single Pydantic AI call)
  Full transcript → LLM → structured output (3-7 segments, 10-45s each)
  Per-segment virality scoring:
    hook_score (0-25) + engagement (0-25) + value (0-25) + shareability (0-25) = 0-100
  Hook type classification: question, statement, statistic, story, contrast
  Output: [{start, end, text, virality_scores, reasoning, hook_type}]

CLIP GENERATION (per segment)
  Face detection: MediaPipe → OpenCV DNN → Haar cascade (fallback chain)
  Crop to 9:16 vertical centered on face
  Render word-synced subtitles (custom font + color + template)
  Optional: B-roll from Pexels API
  Optional: transition effects between segments
  Encode: H.264 + AAC
  Output: vertical MP4 clip files
```

**Key logic**: Single LLM call is faster but less granular. 4-component virality scoring is more actionable than a single float. Face-aware vertical cropping produces platform-ready clips. Aggressive caching avoids re-processing.

---

## 3. Pros & Cons

### AutoClip

| Pros | Cons |
|------|------|
| Granular 6-step pipeline (fine control per step) | Single LLM provider (Alibaba Qwen only) |
| **Collection/clustering** (unique - groups clips by theme) | Requires SRT file (no auto-transcription) |
| **Category-specific prompts** (knowledge, business, speech) | No vertical video / no face detection |
| YouTube + Bilibili support | Heavyweight Celery (3 extra processes) |
| SQLAlchemy ORM (maintainable, migrations) | SQLite default (bad for concurrency) |
| Zustand state management | Polling-based progress (not real-time) |
| Drag-and-drop clip reordering | No auth, no billing |
| Subtitle editing | No caching (re-processes everything) |
| Hierarchical outline extraction | No B-roll, no transitions |

### SupoClip

| Pros | Cons |
|------|------|
| Async-first architecture (performant) | **No collections/clustering** |
| Multi-LLM (OpenAI, Google, Anthropic, Ollama) | YouTube only (no Bilibili) |
| Auto-transcription with word-level timing | Raw SQL (harder to maintain) |
| Vertical 9:16 + face-aware cropping | **No category-specific prompts** |
| 4-component virality scoring (0-100) | Single LLM call (less granular control) |
| SSE real-time progress | 63KB monolith frontend page |
| B-roll + transitions | No drag-and-drop reordering |
| Processing modes (fast/balanced/quality) | No subtitle editing |
| Auth + billing (SaaS-ready) | No platform upload integration |
| Clip editing (trim, split, merge) | Legacy code still present |
| Aggressive caching | |
| Full testing suite + CI/CD | |

---

## 4. New Project Design (TypeScript Full Stack)

### 4.1 Tech Stack

```
BACKEND
├── NestJS (TypeScript) .............. Framework
├── BullMQ + @nestjs/bullmq ......... Task queue (Redis-backed)
├── Prisma + PostgreSQL .............. Database + ORM
├── Zod .............................. Validation + LLM structured output
├── SSE (@Sse decorator) ............ Real-time progress
├── AssemblyAI SDK ................... Transcription (word-level)
├── Direct LLM SDKs .................. Multi-provider LLM
│   ├── openai ....................... OpenAI + Ollama (via base URL)
│   ├── @anthropic-ai/sdk ........... Anthropic Claude
│   ├── @google/generative-ai ....... Google Gemini
│   └── Thin LLMService wrapper + Zod for structured output
├── FFmpeg (native binary, child_process) ... Video processing
├── MediaPipe / face-api.js ......... Face detection
├── Sharp ............................ Thumbnails
├── Passport / @nestjs/passport ...... Auth (JWT + sessions)
└── Redis ............................ Cache + queue + pub/sub

FRONTEND
├── React 19 + Vite .................. SPA framework + build tool
├── TypeScript ....................... Type safety
├── Zustand .......................... State management
├── React Query (@tanstack/react-query) ... Server state + caching
├── React Hook Form + Zod ........... Forms + validation
├── ShadCN UI + Tailwind CSS ........ Component library + styling
├── @dnd-kit ......................... Drag and drop (replaces react-beautiful-dnd)
└── EventSource API .................. SSE client for progress

INFRASTRUCTURE
├── Docker Compose ................... Orchestration
│   ├── app (NestJS backend)
│   ├── worker (BullMQ processor)
│   ├── frontend (Vite dev / nginx prod)
│   ├── postgres
│   └── redis
├── Prisma Migrate ................... Schema migrations
└── GitHub Actions ................... CI/CD
```

### 4.2 Complete SupoClip Features (all included in new project)

Every feature from SupoClip is preserved and enhanced:

#### Video Processing
- [x] Vertical 9:16 formatting with face-aware cropping (MediaPipe → DNN → Haar fallback)
- [x] Word-synced subtitles from AssemblyAI with word-level timestamps
- [x] **10 caption templates**: Default, Hormozi, MrBeast, Minimal, TikTok, Neon, Podcast (+ animations: karaoke, pop, fade, bounce)
- [x] **Custom font upload** (TTF/OTF) + font discovery endpoint
- [x] Font customization per task: family, size (12-72px), color (hex)
- [x] Caption position: top / middle / bottom
- [x] **Word highlighting** in captions with custom highlight colors
- [x] B-roll integration via Pexels API (search, overlay, toggle per task)
- [x] Transition effects between clips (MP4 overlay files)
- [x] H.264 video + AAC audio encoding
- [x] Even pixel dimension enforcement
- [x] Source FPS preservation

#### AI Analysis
- [x] Multi-provider LLM (OpenAI, Google, Anthropic, Ollama)
- [x] Structured output with Zod validation
- [x] 4-component virality scoring: hook (0-25), engagement (0-25), value (0-25), shareability (0-25) = total 0-100
- [x] Hook type classification: question, statement, statistic, story, contrast
- [x] AI reasoning per segment
- [x] Relevance scoring
- [x] B-roll keyword suggestions per segment

#### Clip Editing
- [x] **Trim** clips with start/end offset sliders
- [x] **Split** clip at timestamp into two clips
- [x] **Merge** multiple clips into one
- [x] **Caption text editing** with highlight word selection
- [x] **Clip regeneration** after editing (re-render with new settings)
- [x] **Video effects**: brightness, contrast, saturation, blur, hue rotation, zoom
- [x] **Export presets**: TikTok (1080x1920, 10M bitrate), Reels (12M), YouTube Shorts (10M)
- [x] Playback controls: rate adjustment, volume, mute

#### Task Management
- [x] Task states: pending → queued → processing → completed / error / cancelled
- [x] **Task cancel** (active/queued tasks)
- [x] **Task resume** (cancelled/errored tasks)
- [x] **Batch operations**: cancel, resume, delete multiple tasks
- [x] **Stale task detection** (auto-fail tasks stuck in queue > configurable timeout)
- [x] **Dead-letter queue** for exhausted retries
- [x] Task title editing
- [x] Task-level settings: apply font/template/B-roll to all clips at once
- [x] **Stage timings** tracking (pipeline_seconds, render_seconds per task)

#### Real-Time Progress
- [x] SSE (Server-Sent Events) via Redis pub/sub
- [x] Progress breakdown: 0-10% starting, 10-70% analysis, 70-95% rendering, 95-100% completion
- [x] Event types: status, progress, message, close

#### Processing Modes
- [x] **Fast** - fewer clips, nano transcription model
- [x] **Balanced** - moderate quality/speed
- [x] **Quality** - best output, slower

#### Caching ⏳ DEFERRED (apply later)
- [ ] Transcript cache (SHA256 key: source_type|mode|url)
- [ ] Analysis cache (reuse AI results)
- [ ] Cache hit tracking per task

#### Authentication & Billing ⏳ DEFERRED (apply later)
- [ ] Auth: email/password signup + login with session cookies
- [ ] User roles: regular / admin
- [ ] **Billing plans**: Free (usage limits) / Pro (unlimited, custom fonts)
- [ ] **Stripe integration**: subscriptions, webhooks, customer management
- [ ] Subscription states: inactive, active, trialing, past_due, cancelled
- [ ] Usage tracking and rate limiting per plan
- [ ] Billing period tracking + trial end dates

#### Notifications & Feedback ⏳ DEFERRED (apply later)
- [ ] **Email notifications** on task completion (via Resend or similar)
- [ ] **Subscription emails** (subscribed/unsubscribed events)
- [ ] **Feedback system**: categories (bug, feature, general, sales) → Discord webhooks
- [ ] User notification preferences (notify_on_completion toggle)

#### Admin ⏳ DEFERRED (apply later)
- [ ] Admin health check endpoint
- [ ] Admin user management (toggle admin status)
- [ ] Admin dashboard UI
- [ ] **Performance metrics** endpoint (aggregate processing stats)

#### Frontend UX
- [x] YouTube URL input with **thumbnail preview**
- [x] Video upload with drag-and-drop
- [x] Dark mode support (next-themes equivalent)
- [x] Responsive design (mobile-first)
- [x] Skeleton loading states
- [x] Toast notifications (sonner equivalent)
- [x] Batch selection with indeterminate checkbox state
- [x] Floating action bar for batch commands

### 4.3 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                 │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌───────────┐ │
│  │  Zustand  │  │  React   │  │   React   │  │  ShadCN   │ │
│  │  Store    │  │  Query   │  │ Hook Form │  │    UI     │ │
│  └──────────┘  └──────────┘  └───────────┘  └───────────┘ │
│         ↕ HTTP (REST)              ↕ SSE (progress)         │
└─────────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (NestJS)                           │
│                                                             │
│  Controllers (REST API)                                     │
│    ├── ProjectController   (CRUD, upload, download)         │
│    ├── TaskController      (create, cancel, resume, delete, │
│    │                        batch ops, SSE progress, settings)│
│    ├── ClipController      (list, trim, split, merge,       │
│    │                        captions, regenerate, export)    │
│    ├── CollectionController (create, update, reorder)       │
│    ├── MediaController     (fonts CRUD, transitions,        │
│    │                        caption templates, B-roll status)│
│    └── AuthController      (login, register, session) [DEFERRED]│
│    // DEFERRED: BillingController, FeedbackController,      │
│    //           AdminController, MetricsController          │
│         ↓                                                   │
│  Services (Business Logic)                                  │
│    ├── ProjectService                                       │
│    ├── TaskService         → enqueues BullMQ jobs, cancel,  │
│    │                         resume, batch ops, settings     │
│    ├── PipelineService     → orchestrates AI steps          │
│    ├── TranscriptionService → AssemblyAI SDK                │
│    ├── LLMService          → Direct LLM SDKs (multi-provider)│
│    ├── VideoService        → FFmpeg + face detection        │
│    ├── ClipService         → trim, split, merge, export     │
│    ├── ClipEditorService   → video effects, caption overlay │
│    ├── CollectionService   → clustering logic               │
│    ├── FontService         → discovery, upload, validation  │
│    └── CaptionTemplateService → template registry           │
│    // DEFERRED: CacheService, BillingService, EmailService, │
│    //           FeedbackService                             │
│         ↓                                                   │
│  Prisma ORM → PostgreSQL                                    │
│                                                             │
│  BullMQ Worker (separate process)                           │
│    ├── ProcessVideoJob     → full pipeline execution        │
│    ├── TranscribeJob       → AssemblyAI transcription       │
│    └── ExportJob           → final video rendering          │
│         ↓                                                   │
│  Redis (queue + cache + SSE pub/sub)                        │
└─────────────────────────────────────────────────────────────┘
```

### 4.3 Prisma Schema (Key Models)

```prisma
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  name          String?
  password      String
  image         String?
  emailVerified Boolean  @default(false)
  isAdmin       Boolean  @default(false)
  // Billing (from SupoClip)
  plan                String   @default("free") // free, pro
  subscriptionStatus  String?  // inactive, active, trialing, past_due, cancelled
  stripeCustomerId    String?
  stripeSubscriptionId String?
  billingPeriodStart  DateTime?
  billingPeriodEnd    DateTime?
  trialEndsAt         DateTime?
  // Preferences
  notifyOnCompletion  Boolean  @default(true)
  projects  Project[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Project {
  id          String       @id @default(uuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id])
  title       String
  sourceUrl   String?      // YouTube URL
  sourceType  SourceType   // YOUTUBE, UPLOAD
  videoPath   String?
  srtPath     String?
  duration    Int?
  status      ProjectStatus
  tasks       Task[]
  clips       Clip[]
  collections Collection[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}

model Task {
  id              String     @id @default(uuid())
  projectId       String
  project         Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  status          TaskStatus // QUEUED, PROCESSING, COMPLETED, ERROR, CANCELLED
  processingMode  ProcessingMode // FAST, BALANCED, THOROUGH
  currentStep     String?
  progress        Int        @default(0)
  // Font customization (from SupoClip)
  fontFamily      String?
  fontSize        Int?       // 12-72
  fontColor       String?    // hex color
  captionTemplate String?    // default, hormozi, mrbeast, minimal, tiktok, neon, podcast
  includeBroll    Boolean    @default(false)
  // Error & cache
  errorCode       String?    // download_error, transcription_error, analysis_error, cancelled
  errorMessage    String?
  cacheKey        String?    // SHA256 for cache lookup
  cacheHit        Boolean    @default(false)
  // Timing
  stageTimings    Json?      // {pipeline_seconds, render_seconds}
  startedAt       DateTime?
  completedAt     DateTime?
  completionNotificationSentAt DateTime?
  createdAt       DateTime   @default(now())
}

model Transcript {
  id        String @id @default(uuid())
  projectId String @unique
  project   Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  text      String
  words     Json   // [{text, start, end, confidence, speaker}]
  utterances Json  // [{text, start, end, speaker, words[]}]
  cacheKey  String? @unique
}

model Clip {
  id             String  @id @default(uuid())
  projectId      String
  project        Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  taskId         String?
  title          String
  text           String? // transcript text for this segment
  startTime      Float
  endTime        Float
  duration       Float
  filePath       String?
  thumbnailPath  String?
  // Virality scoring (from SupoClip)
  hookScore      Int?    // 0-25
  engagementScore Int?   // 0-25
  valueScore     Int?    // 0-25
  shareabilityScore Int? // 0-25
  totalScore     Int?    // 0-100
  hookType       String? // question, statement, statistic, story, contrast
  relevanceScore Float?
  reasoning      String?
  clipOrder      Int     @default(0)
  sortOrder      Int     @default(0)
  collections    CollectionClip[]
  createdAt      DateTime @default(now())
}

model Collection {
  id          String   @id @default(uuid())
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  title       String
  summary     String?
  category    String?  // knowledge, business, speech, entertainment
  sortOrder   Int      @default(0)
  clips       CollectionClip[]
  createdAt   DateTime @default(now())
}

model CollectionClip {
  collectionId String
  collection   Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  clipId       String
  clip         Clip       @relation(fields: [clipId], references: [id], onDelete: Cascade)
  sortOrder    Int        @default(0)
  @@id([collectionId, clipId])
}

model Source {
  id        String @id @default(uuid())
  projectId String
  type      String // youtube, upload
  title     String?
  url       String?
  filePath  String?
  createdAt DateTime @default(now())
}

model Feedback {
  id        String @id @default(uuid())
  userId    String?
  category  String // bug, feature, general, sales
  message   String
  createdAt DateTime @default(now())
}

model ProcessingCache {
  id        String @id @default(uuid())
  cacheKey  String @unique  // SHA256(sourceType|mode|url)
  cacheType String           // TRANSCRIPT, ANALYSIS, OUTLINE
  data      Json
  expiresAt DateTime?
  createdAt DateTime @default(now())
}
```

### 4.4 Hybrid Pipeline Design (Best of Both)

The key innovation: **user chooses Fast or Thorough mode**.

#### Fast Mode (1 LLM call, like SupoClip)
```
Input (URL/upload + optional SRT)
  ↓
Transcription (AssemblyAI OR parse SRT) → cache
  ↓
Single LLM Analysis (Direct LLM SDKs + Zod schema):
  → 3-7 segments with virality scores (4-component)
  → hook type classification
  → B-roll keywords (optional)
  ↓
Video Generation:
  → Face detection → vertical 9:16 crop
  → Word-synced subtitles (custom font/template)
  → Optional B-roll overlay
  → Optional transitions
  ↓
Result: clips with virality scores
```

#### Thorough Mode (4-5 LLM calls, like AutoClip)
```
Input (URL/upload + optional SRT)
  ↓
Transcription (AssemblyAI OR parse SRT) → cache
  ↓
Step 1: Outline Extraction (LLM per chunk)
  → Category-specific prompt (knowledge/business/speech/entertainment)
  → [{title, subtopics[], chunk_index}]
  ↓
Step 2: Timeline + Segment Selection (LLM)
  → Map topics to timestamps
  → [{topic, start, end, events[]}]
  ↓
Step 3: Virality Scoring (LLM)
  → 4-component scoring (hook, engagement, value, shareability)
  → Filter by threshold
  ↓
Step 4: Title Generation (LLM)
  → Catchy titles per clip
  ↓
Step 5: Collection Clustering (LLM + keyword fallback)
  → Group clips into themed collections
  → Fallback: keyword dictionary → score buckets
  ↓
Video Generation (same as fast mode):
  → Face detection → crop → subtitles → B-roll → transitions
  ↓
Result: clips + collections with virality scores
```

### 4.5 Frontend Architecture

```
src/
├── main.tsx                     # Entry point
├── App.tsx                      # Router setup (react-router-dom)
├── routes/
│   ├── HomePage.tsx             # Project list + create (URL input, upload)
│   ├── TaskListPage.tsx         # All tasks with batch ops (cancel, resume, delete)
│   ├── ProjectPage.tsx          # Project detail + clip list + collections
│   ├── ClipEditorPage.tsx       # Full clip editor (trim, split, merge, effects, export)
│   ├── SettingsPage.tsx         # User preferences + notification prefs
│   ├── SignInPage.tsx           # Login              [DEFERRED]
│   ├── SignUpPage.tsx           # Register           [DEFERRED]
│   └── AdminPage.tsx            # Admin dashboard    [DEFERRED]
├── components/
│   ├── project/
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectForm.tsx      # react-hook-form + zod
│   │   ├── UploadZone.tsx       # Drag-and-drop upload
│   │   ├── YouTubeInput.tsx     # URL input + thumbnail preview
│   │   └── ProcessingOptions.tsx # Mode, category, font, template, B-roll toggles
│   ├── clip/
│   │   ├── ClipCard.tsx         # Preview + virality score breakdown
│   │   ├── ClipList.tsx         # @dnd-kit sortable
│   │   ├── ClipEditor.tsx       # Trim/split/merge controls
│   │   ├── VideoPlayer.tsx      # Playback: rate, volume, mute
│   │   ├── VideoEffects.tsx     # Brightness, contrast, saturation, blur, hue, zoom
│   │   ├── CaptionEditor.tsx    # Text editing, position, highlight words, font
│   │   └── ExportPanel.tsx      # TikTok/Reels/Shorts presets + progress
│   ├── collection/
│   │   ├── CollectionCard.tsx
│   │   └── CollectionList.tsx   # @dnd-kit sortable
│   ├── task/
│   │   ├── TaskCard.tsx         # Status indicators
│   │   ├── TaskProgress.tsx     # SSE-powered progress bar
│   │   ├── PipelineSteps.tsx    # Step-by-step visualization
│   │   ├── TaskSettings.tsx     # Font/template/B-roll overrides per task
│   │   └── BatchActions.tsx     # Floating action bar for batch operations
│   ├── media/
│   │   ├── FontSelector.tsx     # Font family picker + upload custom font
│   │   ├── TemplateSelector.tsx # Caption template picker with previews
│   │   └── ColorPicker.tsx      # Hex color picker for fonts
│   ├── billing/                 # [DEFERRED]
│   │   ├── BillingStatus.tsx
│   │   └── PlanSelector.tsx
│   ├── feedback/                # [DEFERRED]
│   │   └── FeedbackButton.tsx
│   └── ui/                      # ShadCN components (Button, Input, Progress, etc.)
├── hooks/
│   ├── useSSE.ts                # SSE connection hook for progress
│   ├── useProjects.ts           # react-query: project CRUD
│   ├── useTasks.ts              # react-query: task CRUD + batch ops
│   ├── useClips.ts              # react-query: clip operations
│   ├── useClipEditor.ts         # Editor state (effects, captions)
│   ├── useFonts.ts              # react-query: font discovery
│   ├── useAuth.ts               # Auth state + session   [DEFERRED]
│   └── useBilling.ts            # react-query: billing   [DEFERRED]
├── stores/
│   ├── useProjectStore.ts       # Zustand: projects state
│   ├── useClipStore.ts          # Zustand: clip editing state
│   ├── useProgressStore.ts      # Zustand: SSE progress tracking
│   └── useThemeStore.ts         # Zustand: dark mode toggle
├── services/
│   └── api.ts                   # Axios + react-query config + auth interceptors
├── schemas/
│   └── forms.ts                 # Zod schemas (shared with backend)
└── types/
    └── index.ts                 # TypeScript interfaces
```

**React Query for server state** (fetching, caching, refetching):
```typescript
// hooks/useProjects.ts
export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: fetchProjects })
export const useCreateProject = () => useMutation({ mutationFn: createProject, onSuccess: () => queryClient.invalidateQueries(['projects']) })
```

**Zustand for client state** (UI state, drag positions, editor state):
```typescript
// stores/useProgressStore.ts
export const useProgressStore = create<ProgressState>((set) => ({
  tasks: {},
  updateProgress: (taskId, data) => set((state) => ({ tasks: { ...state.tasks, [taskId]: data } })),
}))
```

**React Hook Form + Zod for forms**:
```typescript
const projectSchema = z.object({
  url: z.string().url().optional(),
  processingMode: z.enum(['fast', 'balanced', 'thorough']),
  category: z.enum(['knowledge', 'business', 'speech', 'entertainment', 'general']),
  outputFormat: z.enum(['vertical', 'horizontal', 'both']),
})
```

### 4.6 What Each Original Project Contributes

| Feature | Source | Why |
|---------|--------|-----|
| **From AutoClip** | | |
| Multi-step pipeline (thorough mode) | AutoClip | Fine-grained control per step |
| Collection/clustering | AutoClip | Unique feature, no equivalent in SupoClip |
| Category-specific prompts | AutoClip | Tailored AI behavior by content type |
| ~~Bilibili support~~ | ~~AutoClip~~ | REMOVED |
| Drag-and-drop reordering | AutoClip | Better UX for clip management |
| Subtitle editing | AutoClip | Manual caption adjustment |
| **From SupoClip (ALL features)** | | |
| Multi-provider LLM | SupoClip | Flexibility, no vendor lock-in |
| Auto-transcription (word-level) | SupoClip | No SRT dependency |
| Vertical 9:16 + face detection | SupoClip | Platform-ready short-form clips |
| 4-component virality scoring | SupoClip | Actionable scoring breakdown |
| SSE real-time progress | SupoClip | Better UX than polling |
| B-roll (Pexels) + transitions | SupoClip | Professional-quality output |
| Processing modes (fast/balanced/quality) | SupoClip | Flexibility |
| Transcript + analysis caching | SupoClip | ⏳ DEFERRED |
| Clip editing (trim/split/merge) | SupoClip | Post-generation refinement |
| 10 caption templates + animations | SupoClip | Visual variety |
| Custom font upload + discovery | SupoClip | Branding |
| Video effects (brightness, contrast, etc.) | SupoClip | Editor polish |
| Caption position + word highlighting | SupoClip | Fine subtitle control |
| Clip regeneration after editing | SupoClip | Re-render with changes |
| Export presets (TikTok/Reels/Shorts) | SupoClip | Platform-specific bitrates |
| Task cancel/resume lifecycle | SupoClip | Robust job management |
| Dead-letter queue + stale detection | SupoClip | Failure recovery |
| Batch task operations | SupoClip | Bulk management |
| Auth (email/password + sessions) | SupoClip | ⏳ DEFERRED |
| Stripe billing (Free/Pro plans) | SupoClip | ⏳ DEFERRED |
| Email notifications (completion + billing) | SupoClip | ⏳ DEFERRED |
| Feedback system → Discord webhooks | SupoClip | ⏳ DEFERRED |
| Admin dashboard + user management | SupoClip | ⏳ DEFERRED |
| Performance metrics endpoint | SupoClip | ⏳ DEFERRED |
| YouTube thumbnail preview | SupoClip | UX polish |
| Dark mode | SupoClip | Accessibility |
| Stage timings tracking | SupoClip | Performance visibility |

### 4.7 New Improvements (Neither Project Has)

1. **Full TypeScript stack** - End-to-end type safety, shared Zod schemas between frontend and backend
2. **Hybrid pipeline mode** - User chooses fast (1 LLM call) or thorough (multi-step)
3. **Both orientations** - Horizontal AND vertical output (not just one)
4. **Prisma migrations** - Proper schema versioning (neither project has this well)
5. **BullMQ dashboard** - Built-in job monitoring via Bull Board
6. **Shared Zod schemas** - Same validation on frontend forms and backend API
7. **React Query caching** - Smart client-side cache with background refetching
8. **Platform export presets** - TikTok, Instagram Reels, YouTube Shorts, Twitter/X
9. **Pluggable platform adapters** - Easy to add new video sources (YouTube, Vimeo, etc.)
10. **Single repository** - Backend (`/backend`) and frontend (`/frontend`) in one repo, shared types via `/shared` directory (no monorepo tooling needed)

---

## 5. Summary

| Verdict | Details |
|---------|---------|
| **SupoClip wins on** | Async architecture, multi-LLM, video quality (vertical, face detection, subtitles, B-roll), real-time progress, auth/billing, testing |
| **AutoClip wins on** | Granular pipeline, collections/clustering, category prompts, multi-platform, ORM, drag-and-drop, subtitle editing |
| **New project advantage** | TypeScript full-stack with type safety, hybrid pipeline (fast OR thorough), both orientations, combines all unique features from both |
| **Biggest risk** | Video processing in Node.js (FFmpeg wrapper landscape is unstable - fluent-ffmpeg archived May 2025). May need to shell out to Python for heavy processing or use native FFmpeg via child_process. |
