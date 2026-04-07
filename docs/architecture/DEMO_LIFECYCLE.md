# Demo: Website → Zeno Full Lifecycle

> **Goal**: Show the complete prospect-to-alumni journey across EDMS (website) and Zeno (school platform)

---

## Demo Flow (7 steps, ~15 minutes)

### Step 1: The Website (EDMS)

**Show**: `http://localhost/` — Epitech Africa public website

- Homepage with hero, formations grid, campus info, news
- Navigate to a **formation page** (e.g., PGE — Programme Grande École)
- Point out the **"Candidater" CTA button** → links to Zeno with UTM tracking
- Show the **events section** with upcoming JPO

**Key message**: *"The website is powered by EDMS — a schema-driven CMS. Content is managed by the marketing team via the admin panel."*

### Step 2: QR Code at JPO Event (EDMS → Zeno)

**Show**: A printed/displayed QR code for the JPO event

- QR encodes: `https://epitech.africa/formation-pages/pge-1?utm_source=jpo&utm_medium=qr&utm_campaign=jpo-mars-2026`
- Prospect scans → lands on the **formation detail page** on the website
- Clicks **"Commencer ma candidature"** → redirected to:
  `https://candidat.epitech.africa/app/signup?utm_source=jpo&utm_medium=qr&utm_campaign=jpo-mars-2026`

**Key message**: *"Every interaction is tracked. We know this candidate came from the JPO via QR code."*

### Step 3: Candidate Registration (Zeno)

**Show**: `http://candidat.localhost/app/signup` — Candidate portal

- Fill the signup form (firstName, lastName, email, phone, password)
- Submit → candidate created with UTM params attached
- Redirect to **admission form** → fill personal details

**Key message**: *"The candidate is now in Zeno's admissions pipeline. UTM data links them to the JPO campaign."*

### Step 4: Admissions Pipeline (Zeno Staff Portal)

**Show**: `http://localhost/app/admissions-pipeline` — Admissions Kanban

- New candidate appears in the **"Leads"** column
- Show UTM attribution: source=jpo, medium=qr, campaign=jpo-mars-2026
- Move through stages: **lead → tests_sent → tests_passed → interview → admitted → enrolled**
- Show campaign funnel analytics (conversion rate by source)

**Key message**: *"Staff can see the full funnel. QR scans vs. website vs. social — all tracked."*

### Step 5: Student Academic Follow-up (Zeno Student Portal)

**Show**: `http://etudiant.localhost/app/` — Student portal

- Student dashboard with promotion, modules, grades
- Attendance tracking (present/absent/late)
- Grade evolution chart
- Pedagogical alerts and comments
- Planning view (upcoming sessions, deadlines)

**Key message**: *"From admission to graduation, everything is tracked in one system."*

### Step 6: Graduation & Alumni Transition

**Show**: Staff view → Student profile → Status: "Graduated"

- Student status changes to `graduated`
- Alumni record auto-created (or manually transitioned)
- Skills, experiences, and career data populated

**Key message**: *"When a student graduates, they transition seamlessly to the alumni network."*

### Step 7: Alumni Job Search (Zeno Alumni Portal)

**Show**: `http://alumni.localhost/app/` — Alumni portal

- Alumni dashboard with profile, skills, job search status
- **Matching offers** — skill-based algorithm shows relevant jobs
- Match score percentage for each offer
- Can update profile, add experiences, toggle mentor status

**Key message**: *"The alumni portal matches graduates with partner job offers. The lifecycle is complete."*

---

## Architecture During Demo

```
localhost/        → EDMS website (via Traefik)
localhost/app/    → Zeno SPA (via Traefik)
localhost/api/    → Zeno API (via Traefik)

  EDMS Website                    Zeno Platform
  ────────────                    ─────────────
  Homepage
  Formation pages  ──UTM link──→  Candidate signup
  JPO event page   ──QR code──→  Candidate signup
  News / Campus                   Admissions pipeline
  Admin panel                     Student portal
                                  Alumni portal
```

All traffic goes through **Traefik on port 80** — no direct ports in URLs:

```
http://localhost/              → EDMS website (public site)
http://localhost/app/          → Zeno React SPA (staff portal)
http://localhost/api/          → Zeno Express API
http://localhost/admin/        → EDMS admin panel
http://localhost/edms/         → EDMS API
http://candidat.localhost/     → Zeno candidate portal
http://etudiant.localhost/     → Zeno student portal
http://alumni.localhost/       → Zeno alumni portal
```

---

## How to Run the Demo

### Step 0: Start Traefik (once)

```bash
cd /Users/franckbirba/Documents/AEIG/zeno/files/epitech-school-app
docker compose up traefik -d
# → Traefik at http://localhost:80 (routes all traffic)
# → Dashboard at http://localhost:8082
```

### Terminal 1: EDMS Website (:3000 → Traefik routes `/` here)

```bash
cd /Users/franckbirba/DEV/EDMS
npx tsx examples/landing-page/server.ts
# → http://localhost/           (website via Traefik)
# → http://localhost/admin/     (EDMS admin via Traefik)
# → http://localhost/      (direct, for debugging)
```

### Terminal 2: Zeno Backend (:3002 → Traefik routes `/api` here)

```bash
cd /Users/franckbirba/Documents/AEIG/zeno/files/epitech-school-app/server
npm run dev
# → http://localhost/api/       (API via Traefik)
# → http://localhost:3002/      (direct, for debugging)
```

### Terminal 3: Zeno Frontend (:5173 → Traefik routes `/app` here)

```bash
cd /Users/franckbirba/Documents/AEIG/zeno/files/epitech-school-app
npm run dev
# → http://localhost/app/                  (staff portal via Traefik)
# → http://candidat.localhost/app/         (candidate portal via Traefik)
# → http://etudiant.localhost/app/         (student portal via Traefik)
# → http://alumni.localhost/app/           (alumni portal via Traefik)
```

### QR Code Generation

Use Zeno's built-in UTM Builder to create the link and QR code:
1. Go to `http://localhost/app/marketing/utm-links`
2. Click "Nouveau lien UTM"
3. Use preset "QR JPO" or fill manually:
   - Base URL: `http://localhost/candidature`
   - Source: `jpo`, Medium: `qr`, Campaign: `jpo-mars-2026`
4. Save → open the link detail → QR Code tab → download PNG
5. Print or display on screen for the demo

The `QRCodeDisplay` component generates QR codes locally via the `qrcode` npm package.

---

## CTA URL Patterns (EDMS → Zeno)

All website CTAs follow this pattern:

```
https://candidat.epitech.africa/app/signup
  ?utm_source={source}
  &utm_medium={medium}
  &utm_campaign={campaign}
  &utm_content={content}
```

| Page | CTA Label | utm_source | utm_medium | utm_campaign | utm_content |
|------|-----------|------------|------------|--------------|-------------|
| Homepage hero | Candidater | website | hero_cta | homepage | hero |
| Formation PGE | Commencer ma candidature | website | formation_cta | pge-1 | formation_page |
| Formation Bachelor | Commencer ma candidature | website | formation_cta | bachelor | formation_page |
| Admission page | Créer mon compte | website | admission_page | admission | cta_main |
| JPO event QR | *(QR scan)* | jpo | qr | jpo-mars-2026 | qr_scan |
| News article CTA | En savoir plus | website | news_cta | {article_slug} | news |
| Campus page CTA | Candidater au campus | website | campus_cta | campus-abidjan | campus |

### Dev URLs (for localhost demo)

Replace `candidat.epitech.africa` with `candidat.localhost` (behind Traefik, no port):

```
http://candidat.localhost/app/signup?utm_source=website&utm_medium=hero_cta&utm_campaign=homepage
```

---

## What Each System Manages

| Content | System | Admin URL |
|---------|--------|-----------|
| Homepage, formations, campus, news | EDMS | `localhost/admin` |
| Candidates, admissions pipeline | Zeno | `localhost/app/admissions-pipeline` |
| Students, grades, attendance | Zeno | `localhost/app/students` |
| Events (JPO, hackathons) | Zeno | `localhost/app/events` |
| Alumni, job offers | Zeno | `localhost/app/alumni` |
| UTM links & tracking | Zeno | `localhost/app/marketing/utm-links` |
| Campaign funnels | Zeno | `localhost/app/marketing/campaigns` |

---

## Live Events Feed (EDMS ← Zeno)

The EDMS website automatically fetches upcoming events from Zeno:

- **Endpoint**: `GET /api/events/public/upcoming` (no auth required)
- **Polling**: Every 5 minutes, EDMS refreshes the homepage events section
- **Fallback**: If Zeno API is unreachable, seed events are used
- **Configure**: `ZENO_API_URL=http://localhost/api` env var on EDMS (default behind Traefik)

To create events for the demo:
1. Go to Zeno → Events → New Event
2. Set status to **Published**, start date in the future
3. Wait up to 5 minutes (or restart EDMS) → events appear on website

---

## Future Integration (Post-Demo)

Once the demo validates the approach:

1. **Shared auth** — Same JWT secret, Zeno as identity provider
2. **EDMS news ↔ Zeno social content** — Sync between website articles and social posts
3. **Real-time stats** — Website visitor count shown in Zeno marketing dashboard
4. **Same domain** — Both behind Traefik on epitech.africa (see EDMS_INTEGRATION.md)
