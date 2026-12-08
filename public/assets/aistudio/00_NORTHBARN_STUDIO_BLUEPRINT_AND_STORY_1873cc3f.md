# North Barn Studio — Master UI Layout & Screen Architecture Blueprint (For Google AI Studio)

> **Purpose:** Companion doc to the *96 GB Colab & ComfyUI Architecture Blueprint*. Attach or paste this into Google AI Studio alongside the Runway, Higgsfield, and Google Flow contact sheets so the builder understands the exact frontend shell, per-studio workflows, Jarvis Side Snap Dock, design tokens, and visual layout targets.

---

## 1. Core Architectural & UX Principles

1. **Single-Hub, Isolated Studio Rooms (`http://127.0.0.1:4900`):**
   - **Zero cross-studio bleed:** Three separate studios backed by three isolated SQLite databases:
     - `/` -> **Music & Video (Film Studio)** (`film-studio.db`, 7 stages)
     - `/studios/game` -> **Game Studio** (`game.db`, 6 stages)
     - `/studios/app` -> **App & Web Studio** (`app.db`, 7 stages)
   - **`/hub`** acts as the unified studio launcher, cross-studio Asset/Magic library, 96 GB Cloud Foundry monitor, 6-stage OS Proof Relay bar, and floating Jarvis drawer.
2. **Dark-Only Internal Workspaces + Dual-Theme App Exports:**
   - All internal studio tools enforce `color-scheme: dark` (no light-mode toggle inside creator workspaces).
   - **App & Web Studio** output previews/exports support **Dual-Mode**: Obsidian Dark (`#0B0E14`) + Sunlight Paper (`#F4F5F7`) tested side-by-side (`16:9` desktop + `9:16` mobile) in Stage 7.
3. **Calm Progressive Disclosure (`One Active Stage Card`):**
   - Only **one `[data-stage-panel]` stage card** is visible at a time; future stages stay locked (`aria-disabled="true"`) until earlier stages are approved (`sequential stage gates`).
   - Advanced diagnostics, raw logs, and legacy preset matrices live inside collapsed `<details data-advanced>` or `<details class="compact-disclosure">` accordions.
   - Moving backwards never destroys saved assets: every Stage `2..N` ends with a non-destructive **"Send Revision Note to an Earlier Stage"** (`review-bounce`) disclosure.
4. **Brain-Fog-Friendly, Plain-English Directing (Aphantasia-First):**
   - Zero cryptic jargon on primary surfaces; replace technical sliders/flags with visual cards, plain-English action pills, and concrete `[00:00]` beat/preview thumbnails.
   - Instant safe abort (`Esc` or `⏹ Stop` button) on long AI turns; live streaming progress banners; `Ctrl+V` / drag-and-drop image & short video (`PNG/JPG/WEBP/SVG/MP4/WEBM/MOV`) attachment directly into Jarvis chat and Stage 2 reference vaults.

---

## 2. Visual Design Tokens (Exact Implemented & Target Palettes)

### A. Live Shell Theme (`public/styles/film-studio.css` + `studio-hub-extra.css`)
- **Canvas & Surfaces:** `--bg-canvas: #09090B` · `--bg-surface: #111116` · `--bg-elevated: #17171F` · `--bg-input: #0D0D12`
- **Borders & Ink:** `--border-subtle: #252530` · `--border-strong: rgba(56, 189, 248, 0.58)` · `--text-primary: #F4F4F5` · `--text-muted: #A1A1AA`
- **Accents & Status:**
  - Interactive Sky: `--accent-sky: #38BDF8`
  - Primary CTA Amber: `--accent-amber: #F59E0B` (`#09090B` dark ink)
  - Pass / Live Status: `--status-bg: #0E221B` · `--status-border: #34D399` · `--status-text: #D1FAE5`
  - Alert / Danger Stop: `--alert-bg: #291015` · `--alert-border: #F87171` · `--alert-text: #FEE2E2`
- **Hit Targets & Accessibility:** `min-block-size: 40px` interactive controls (`36px` inside `56px` single-row topbar), `2px solid var(--accent-sky)` `:focus-visible` ring, `<dialog closedby="any">` overlays.

### B. Visual Look-Dev & Gate-2 / Neon Cockpit Theme (`public/styles/tokens-layout.css` + `gate2-studio.css`)
- **Canvas & Surfaces:** `--bg: #0B0E14` · `--bg-strip: #080B10` · `--bg-panel: #12161F` · `--bg-card: #101722`
- **Accents:** `--accent: #2DD4BF` (Teal) · `--ivory: #E8C988` (Warm Gold) · `--done: #6EE7B7` · `--warn: #F59E0B` · `--danger: #F87171`
- **Typography:** `'Outfit'`, `'Plus Jakarta Sans'`, monospace tabular numerics (`JetBrains Mono` / `tabular-nums`) for timecodes, beats, and GPU/VRAM readouts.

---

## 3. Top-Level Screen Architecture

### Screen 1: Unified Studio Hub (`/hub` — `public/hub.html`)
```text
+---------------------------------------------------------------------------------------------------+
| #studio-topbar (56px, single-row): [NB Brand] | [All Studios | Film | Game | App] |               |
|                                    [Jarvis] [3D Rig] [Tea Ride] [Point & Edit] [Full Screen]      |
+---------------------------------------------------------------------------------------------------+
| #hub-os-proof-bar: 6-Stage OS Proof Relay Bar + Stage Receipt + Stage 6 Human [Mark Done ✓]       |
+---------------------------------------------------------------------------------------------------+
| .hub-hero-header                                                                                  |
| #hub-studios-grid (3 isolated cards):                                                             |
|   [Music & Video (/) · film-studio.db]  [Game Studio (/studios/game)]  [App & Web (/studios/app)] |
+---------------------------------------------------------------------------------------------------+
| Expandable Drawers (<details class="compact-disclosure">):                                        |
|   ▸ Permanent Studio Notes & Rules (#hub-studio-notes-disclosure)                                 |
|   ▸ Quick Create / Auto-Produce Project (.hub-quick-create-details)                               |
|   ▸ Cross-Studio Asset Library (#hub-asset-library-disclosure)                                    |
|   ▸ 10-Trick Stage Magic Library (#hub-magic-library-disclosure)                                  |
|   ▸ Quality & Upgrade Foundry (#hub-cloud-foundry-disclosure):                                    |
|       [#hub-96gb-heartbeat-pill] [#hub-drive-sha-pill] [#hub-colab-stuck-alarm-banner]            |
|       [#btn-hub-five-lane-gauntlet] + Top-3 Dual-Theme Upgrade Cards                              |
+---------------------------------------------------------------------------------------------------+
  Floating overlay (when toggled): #hub-jarvis-drawer (drag/float, Ctrl+V media, Speak/Delete/Stop)
```

---

### Screen 2: Per-Studio Workspace (`/`, `/studios/game`, `/studios/app`)
```text
+---------------------------------------------------------------------------------------------------+
| #studio-topbar (56px sticky single-row):                                                          |
|   [← Hub] [#you-are-here pill] | [#dynamic-stage-nav: 1..N pills (locked = aria-disabled)] |      |
|   [Guide: ON] [Jarvis] [Refs/Vault] [Research] [Tools] [🎤 Speak] [🔴 Rec] [History] [✏️ Edit]   |
|   [Approve Stage N →]                                                                             |
+-----------------------------------------------------------------+-----+---------------------------+
| #studio-main (flex-1 scrollable)                                |#snap| #reference-panel          |
|                                                                 |-resi| (Side Snap Dock, 280-560px|
|  [#guided-coach-card]: Step N of M badge · step dots · 1-line  |ze-s|  or floating `⤢ Move`)    |
|                        plain-English coaching note              |eam  |                           |
|  -------------------------------------------------------------  | (6px| [💬 Jarvis] [Refs]       |
|  [#director-mode-bar]:                                          | drag| [Research] [Tools]        |
|    (Co-Direct Step-by-Step) vs (One-Shot Auto-Direct)           | bar)| ------------------------- |
|    [✨ Plan With Jarvis] [⤢ Pop-Out Reader] [⚡ Auto-Finish]   |     | Tab 0 — Jarvis Chat:      |
|  -------------------------------------------------------------  |     |  · Role + Stage context   |
|  [#ws-toolmix-bar]:                                             |     |  · Quick producer chips   |
|    Clickable Tool-Mix Override Pills (Blender / Shader FX /     |     |  · Streaming message log  |
|    Stems / Dual-Theme / 4K) + [▶ Playable Stage Preview]        |     |  · Composer w/ Ctrl+V     |
|  -------------------------------------------------------------  |     |    PNG/JPG/MP4 drop, Mic, |
|  [ONE ACTIVE STAGE PANEL]:                                      |     |    Speak, Delete, Esc Stop|
|    Stage Header + Status Chip                                   |     |                           |
|    Main Stage Cards (only active stage unhidden)                |     | Tab 1 — Refs / Vault:     |
|    Collapsed <details data-advanced> (technical telemetry)      |     |  · Locked Style Pack      |
|    <details> Send Revision Note to Earlier Stage (Bounce-Back)  |     |  · Pinned Cast/Place/Prop |
|                                                                 |     |                           |
|                                                                 |     | Tab 2 — Research:         |
|                                                                 |     |  · Keyword -> Free Stills |
|                                                                 |     |                           |
|                                                                 |     | Tab 3 — Tools (Snap-Ons): |
|                                                                 |     |  · Tea Ride 4-Stem faders |
|                                                                 |     |    + 300-500ms Look-Ahead |
|                                                                 |     |  · 3D 6-View Rig Workshop |
|                                                                 |     |    + #glQueueRigForgeBtn  |
|                                                                 |     |  · Mood Switcher / Beats  |
|                                                                 |     |  · Readiness + Event Log  |
+-----------------------------------------------------------------+-----+---------------------------+
  Pop-out windows & dialogs: #floating-story-panel / #floating-blueprint-panel (Left/Wide/Right snap)
                             #media-preview-dialog · #flight-recorder-dialog · #history-dialog
```

---

## 4. Per-Studio Stage Flows

### A. Music & Video / Film Studio (`/` — 7 Stages)
1. **Stage 1 — Story & Song** *(enforces 3 sequential sub-steps)*:
   - `1. World & Story`: Visual mood starter cards (`Starlit Forest & Harbour`, `Moonlit Mist & Sea`, `Dusk Ridge & Golden Sky`), `#thought-tuner` (generates raw beats, highlights *First-Trope Throwaway* cliché card, Keep/Steer/Cut controls -> compiles to Beat Diagram cards).
   - `2. Song & Beats`: Load MP3/WAV audio -> `Unmix 4 Stems & Visual Map`, **Tea Ride 4-lane highway `<canvas>`**, **5-part Stem-to-Visual Lock** builder (`Instrument Cue -> Camera/Motion Action -> Detail -> Scope -> Strength`), `Silent Acting (No Singing)` toggle.
   - `3. Art Style Look`: Lock cohesive visual pack (`Warm Starlight`, `Mythic Chiaroscuro`, etc.) + collapsed raw diagnostics.
2. **Stage 2 — Cast & Props**:
   - External free reference gallery cards (`Film-Grab`, `Animation Screencaps`, `Unsplash`, `Pexels`, `Civitai`).
   - Jarvis Multi-Angle Turnaround generator + `Ctrl+V`/drop uploader for `Character / Place / Prop` across `Front`, `Side`, `Back`, `Close-Up`, `Wide`, `Reverse Angle`.
3. **Stage 3 — 3D Beat Blocks**:
   - Tea-Ride 3D blockouts & camera plan, 9 Film Tool-Mix pills (`Studio 3D Scene Builder`, `3D Hero Model Builder`, `Music-Reactive Shader Effects`, `Motion Plate Overlay`, `Cinema Motion Finish`, `Vocal & Lip Sync Performance`, `Reference Clip Camera Match`, `6-Track Music Separation`, `Sharp 4K Detail Upscale`), and cloud `96 GB Colab` job queue + 45s auto-sync status/stall alarm.
4. **Stage 4 — Paint Frames**: Paint Frame guides & full-track flipbook preview.
5. **Stage 5 — Video Over 3D**: Cloud video generation profiles (`Wan 2.2 VACE · 720p->4K`, `Wan 2.2 Animate + Relight`, `LongCat Avatar 1.6`) + winning take picker.
6. **Stage 6 — Edit, Color & Sound**: Beat-locked cuts (`8s / 12s / 20s` pacing), shared LUT color presets, lyric captions.
7. **Stage 7 — 4K Master**: Final 4K screening sign-off + non-destructive bounce-back to Stages `1..6`.

### B. App & Web Studio (`/studios/app` — 7 Stages)
1. **Stage 1 — Vision & Style** *(sub-step stepper)*: Pick starter app preset -> **Master Screen Diagram & Carbon UI Critic** -> **Features & What-Drives-What Matrix** -> **Lock Dual-Theme UI Style** (`Dark #0B0E14` + `Sunlight #F4F5F7`) or Custom Dual-Theme creator.
2. **Stage 2 — Brand & Refs**: `Auto-Create 3-Sheet Brand Kit`, `Open Vector Studio`, `Ctrl+V`/drop UI screenshots & sanitized SVGs into `app.db`.
3. **Stage 3 — Wireframes**: 1-for-1 structural SVG wireframes enforcing `>= 40%` calm breathing room and `>= 44px` tap targets.
4. **Stage 4 — Visual Flow**: Dark + Sunlight styled mockups and clickable CSP-clean prototype.
5. **Stage 5 — Live Takes**: Multi-take interactive HTML screen builds, WCAG contrast & CSP audits, single-screen safe redo.
6. **Stage 6 — Polish & Offline**: Shared contrast preset, micro-copy tone, offline caching worker, `16:9` / `9:16` social preview cards.
7. **Stage 7 — Master & Ship**: Side-by-side **Desktop `16:9` Dark** + **Mobile `9:16` Sunlight** screening & verified SHA-256 release bundle export.

### C. Game Studio (`/studios/game` — 6 Stages)
1. **Stage 1 — Core Loop**: Gameplay pillar tiles (e.g., `HBHL Honest Barn Sim` separated from arcade modes), core loop & rule boundaries.
2. **Stage 2 — World & Cast**: Arena/stage atmosphere, character silhouettes & art bible notes.
3. **Stage 3 — Controls & Math**: Input responsiveness, physics/sample-clock invariants, zero hidden rubber-banding.
4. **Stage 4 — Playable Slice**: End-to-end 3-minute period or 4-stem track transition at locked `60fps` (`#ws-play-stage-btn` playable Three.js+GLSL stage preview).
5. **Stage 5 — Audio & Juice**: Impact foley, single-clock stem isolator sweeps, reactive lighting (`<= 3 flashes/sec`).
6. **Stage 6 — Playtest Gate**: Playtest checklist, non-destructive bounce-back, release packaging.

---

## 5. How Runway, Higgsfield & Google Flow Reference Patterns Map Into the UI

The Film / Visual UI synthesis combines three commercial studio patterns with **Jarvis in the Box** (illustrated in our Gate-2 wireframes and Neon Look-Dev concepts):

| Source Inspiration | Reference Screens (`public/assets/gate2/refs/`) | How It Translates Into North Barn Studio |
| :--- | :--- | :--- |
| **Higgsfield** | `04-cinema-studio-2.jpg` (dark cockpit)<br>`06-soul-id-2.jpg` (`Soul-ID` multi-angle character sheets)<br>`03-presets-camera-1.jpg` (visual camera cards)<br>`07-draw-to-video-2.jpg` (`Draw to Video` annotation) | • Dark hero `16:9` Cinema Monitor with `Art Style Pack` visual cards & `2×2` Pinned World Bible (`Cast / Place / Prop`).<br>• Stage 2 `Soul-ID` 3-angle matte turnaround (`Back / Front / 90° Profile`) + `Lit / Clay Silhouette / Topology` toggle (`stage2-character-soul-id-3d-1440x900-dark.png`).<br>• DoP Camera Motion cards (zero cryptic camera numeric sliders) + `Circle / Motion Arrow / Note` draw-over-frame canvas (`stage3-shot-camera-draw-edit-1440x900-dark.png`). |
| **Google Flow** | `03-ingredients-to-video-1.jpg` & `11-at-tagging-1.jpg` (`@` Ingredient chips)<br>`04-scenebuilder-1.jpg` & `07-insert-object-2.jpg` (`Extend / Insert / Remove / Camera` bar)<br>`10-project-grid-1.jpg` (calm card grid) | • Left-hand `@Ingredients` (`Images / Styles / Layouts` or `@Cast / @Places / @Props`) tray + chronological left `Shot Spine` (`stage1..4` wireframes).<br>• Bottom floating **Ingredient Combiner Bar** (`@Ref`, `@Style`, `@Region`, `@Camera`, `@Rule`) feeding one natural-language prompt box.<br>• `Extend / Insert / Remove / Camera` action bar directly below the central frame & 4 tall arc cards (`Opening · Verse · Chorus · Climax`) above the song waveform (`neon_dir2_floating_canvas.png`). |
| **Runway** | `09-references-1.jpg` (chat + reference tray)<br>`08-act-two-1.jpg` (character expression + performance sync)<br>`runway-contact-sheet.jpg` (workflow blocks + light/dark comparison) | • Always-available conversational **Jarvis in the Box** (`Ctrl+V` visual attachments, quick visual draft cards with thumbnails, voice `Speak`, instant `Esc` stop).<br>• Performance pairing pills (`Silent Acting` / `Vocal & Lip Sync Performance`) locked to the audio stems.<br>• `50/50 Draft <-> Final` wipe slider comparing pinned Stage 1/2 reference alongside live 1x build with 4-stem meters below (`stage4-director-50-50-live-1x-1440x900-dark.png`). |

### Neon Look-Dev Visual Synthesis Directions (`1440×900` Targets)
- **Direction 1 — "Cinema Monitor" (`neon_dir1_cinema_monitor.png`):** Left (`Story & Mood` + `Jarvis Visual Story Ideas` thumbnail cards) · Center (`16:9` Hero Stage Viewer + clickable Song Beat Waveform Bar with `Verse / Chorus / Bridge / Finale` jumps) · Right (`Art Style Pack` cards + `2×2 Pinned World Bible`).
- **Direction 2 — "Floating Storyboard Canvas" (`neon_dir2_floating_canvas.png`):** Upper 4-card vertical Scene Arc (`Opening / Verse / Chorus / Climax`) · Full-width Beat Waveform Ribbon · Compact floating bottom `Story + @Tag Pills + Jarvis` prompt dock.
- **Direction 3 — "Director's Lookbook Desk" (`neon_dir3_directors_desk.png`):** Left `34%` Story Summary + **Jarvis in the Box** (`Jarvis Ideas & Free Stills` cards + clickable keyword chips) · Right `66%` large `16:9` monitor with overlaid Song Waveform Bar + horizontal **Art Style Packs & Pinned World Cards** filmstrip underneath.

---

## 6. The Active Film Story We Are Building (*"Where Starlight Falls"*)

- **Project ID / Status:** `prj_90f9526b6de8` — *Sister's Video: Where Starlight Falls*
- **Audio Track:** `Where Starlight Falls — Aiyla Xira` · **`180.04s` (`3:00`)** · **`157.89 BPM`** · `335` detected beats (`stems_ready: 1`, 4 clean-room FLAC stems + beat scores).
- **Locked Visual Style & Acting Rules:**
  - **Style Pack:** `Mythic Oil & Chiaroscuro` (`style-mythic-oil-chiaroscuro`).
  - **Silent Acting ON (`allow_singing: 0`):** Expressive close-ups, eyes, and stillness — **zero lip-sync or singing**.
  - **Continuity Locks:** Dark raven hair for **Elven Queen** (pointed elven ears, pearl-ivory starlight gown); golden-blonde hair for **Golden Shieldmaiden / Éowyn** (rounded human ears, white gown at Stone Hall -> silver battle mail & crest helm on Storm Ridge); two **separate** foes (`Shadow Wraith-King` in spiked steel armor + unarmored four-legged `Winged Fell-Dragon`); zero ghost apparitions in Finale; Elven Queen seated on dry mossy pond bank (never standing inside water, zero torches at Mirror Pond).

### Locked 12-Beat / 4-Act Story Diagram (`180.04s`)
1. **Act I — Memory & Vow (`0:00 – 0:45`):**
   - **Beat 1 (`0:00–0:15`) — *Mirror-Pond Crystal Tear*:** Present night at dry mossy stone bank under cool indigo starlight only. Elven Queen holds the delicate glowing Crystal Teardrop reflecting memory backward.
   - **Beat 2 (`0:15–0:30`) — *Twilight Silver-Birch Meeting*:** Warm amber dusk through silver-birch trunks; young uncrowned Ranger-King in weathered Forest Cloak meets the Elven Queen's gaze.
   - **Beat 3 (`0:30–0:45`) — *The Flower Hill Vow*:** Twilight blossom hill; Elven Queen places the Starlight Pendant into the Ranger-King's palm in eternal silent vow.
2. **Act II — Heartbreak, Dark Drop & Storm Battle (`0:45 – 1:45`):**
   - **Beat 4 (`0:45–1:00`) — *Stone Hall Unspoken Parting*:** Pre-dawn pillars at Stone Hall & Hearth; blonde Shieldmaiden in White Gown watches Ranger-King ride east toward shadow.
   - **Beat 5 (`1:00–1:15`) — *Eye of Sauron Awakening* (`1:03.3` Heavy Bass Drop):** Blazing molten Eye ignites between obsidian horns of the Dark Tower above the armored Shadow Wraith-King and separate unarmored Winged Fell-Dragon.
   - **Beat 6 (`1:15–1:30`) — *Storm Ridge Banner Charge*:** Ranger-King charges beneath the indigo Seven-Star Banner beside the disguised Helmeted Shieldmaiden Rider.
   - **Beat 7 (`1:30–1:45`) — *Storm Ridge Shield-Clash*:** Bareheaded Shieldmaiden (helm fallen on wet slate) fights shoulder-to-shoulder with Ranger-King against Shadow Wraith-King + Fell-Dragon until both shatter into ember dust.
3. **Act III — Graceful Release & Reunion (`1:45 – 2:25`):**
   - **Beat 8 (`1:45–2:00`) — *Sunbreak & The Winged Crown*:** First rose-gold sunbreak; Shieldmaiden lifts the Winged Silver Crown cleanly and lets go with quiet grace.
   - **Beat 9 (`2:00–2:15`) — *White Tree Crown Reunion* (`2:00` Chorus Peak):** Sunlit Marble Citadel courtyard beneath Seven-Star Banner and bursting White Tree blossoms; Ranger-King (now in Royal Armor & Crown) reunites with Elven Queen.
4. **Act IV — Seasons, Mortal Farewell & Starlight Bookend (`2:25 – 3:00`):**
   - **Beat 10 (`2:15–2:30`) — *Four Seasons Beside the Tree*:** Unbroken walk around the White Tree cycling spring blossoms -> summer amber -> autumn crimson -> winter frost as silver grey touches only the mortal Ranger-King.
   - **Beat 11 (`2:30–2:45`) — *Golden Mallorn Wood Farewell*:** Years later; Elven Queen kneels calmly beside his carved stone bier under folded cloak, Pendant, and Winged Crown (grounded stillness, zero ghosts).
   - **Beat 12 (`2:45–3:00`) — *Mirror Pond & Twin Stars*:** Present night bookend on the dry mossy bank (empty hands, zero pendant/torches); Twin Companion Stars gleam side-by-side in the glass water and sky.

### Saved World Bible (`53` Reference Sheets in `studio-relay.db`)
- **Characters:** `Elven Queen`, `Golden Shieldmaiden` (`White Gown`, `Helmeted Rider`, `Éowyn`, `Dernhelm`), `Ranger-King` (`Forest Cloak`, `Royal Armor & Crown`, `Aragorn`), `Shadow Wraith-King`, `Winged Fell-Dragon`.
- **10 Locations & 6 Props:** Mirror Pond, Silver-Birch Wood & Flower Hill, Stone Hall & Hearth, Dunharrow Camp, Dark Tower & Eye of Sauron, Pelennor Fields, Storm Ridge, Marble Citadel & White Tree, Golden Mallorn Autumn Wood, White Ship Harbor; Crystal Teardrop, Starlight Pendant, Silver Battle Helm & Herugrim Sword, Seven-Star Banner, Winged Silver Crown, Last White Swan-Ship.

### Tea Ride Music-to-Visual Locks (`tea_ride_json`)
- **Drums (`kick` / `peak`)** -> `Ember & Weapon Sparks` + `Hard Beat Camera Cut`
- **Bass (`sub_swell` / `pulse`)** -> `Cloak, Hair & Banner Wind` + `Water Ripples & Reflections`
- **Melodics (`high_shimmer`)** -> `Lantern, Torch & Starlight Glow`
- **Vocals (`phrase_entry`)** -> `Silent Emotional Gaze Shift` (closed lips, subtle emotion)

---

## 7. How We Are Building the Two Video Pipelines & Deliverables

### 1. Every Music Film Outputs Two Separate Native Masters
- **Master Video A — `16:9` 4K Cinema (`3840×2160`):** Wide cinematic camera (`FOV 32–35`) with full widescreen blocking.
- **Master Video B — `9:16` Dedicated Vertical Shorts (`1080×1920`):** Built with a separate native vertical camera (`FOV 40`, Mobile Safe Box `x: 90..920, y: 240..1500`) for TikTok/Shorts/Reels — **never** a lazy center-crop of the horizontal render.

### 2. The Two Parallel Studio Video Production Tracks
1. **Track 1 — Narrative AI-over-3D Pipeline (Sister's Video · *Where Starlight Falls*):**
   - **Stages 1–2 (Local UI + Jarvis):** Story Diagram, Tea Ride 4/6-stem music map (`300–500 ms` look-ahead), Style Pack Lock, and Multi-Angle `Soul-ID` Cast/Location/Prop sheets.
   - **Stage 3 (3D Scene Spine + AOVs):** Blender 5.2 camera blockouts + Depth/Normal AOV video passes + GLSL/GeoNodes music-reactive FX + `nbs-continuity-lock` (180° axis top-down SVG maps + Lock 1–5 verification) + `>= 95/100` critic gate (`STAGE3_PASS_SCORE = 95`).
   - **Stages 4–7 (Painted Flipbook + Cloud 96 GB Finish):** Stage 4 painted frame guides (`storyboard-flipbook.mp4`) -> Stage 5 **96 GB Google Colab Worker** (`Wan 2.2 VACE / Animate / S2V 14B BF16` constrained by Stage 3 3D AOVs + `SeedVR2 7B` 4K upscale) -> Stage 6 beat-locked edit, LUT color grade & `.srt`/`.vtt` captions -> Stage 7 dual `16:9` + `9:16` sign-off (`0 MB` idle laptop GPU).
2. **Track 2 — Pure-Code / 3D Engine Visualizer & Mix Movie Pipeline (*Harmonic Frequencies* / *Cyborg DJ* / *HBHL Promo*):**
   - **100% Procedural Three.js WebGL2 / GLSL & Godot/Blender 3D** (`MeshPhysicalMaterial`, studio softbox `PMREMGenerator.fromScene`, `>= 1800` instanced terrain flora, locked `60 FPS`, zero fuzzy Trellis blobs).
   - Driven directly by **Tea Ride Stem Score V2** (`nbs.stem-score.v2`: 6-stem lossless FLACs for `Drums`, `Bass`, `Vocals`, `Guitar`, `Piano`, `Other` + streaming `peaks.json` + drop/chord timeline) locked to one sample clock (`AudioContext.currentTime`) for both **Single-Track 3D Music Videos** and **3–20 Track Continuous 3D DJ Mix Movies** + vertical `9:16` cutdowns.
