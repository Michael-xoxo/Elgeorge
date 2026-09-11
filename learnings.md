# EL-GEORGE Contractors — Project Learnings, Architectural Rules & Session Guidelines

> **Living Knowledge Repository**  
> **Location:** `learnings.md` (Repository Root)  
> **Usage:** Must be loaded, referenced, and updated across every session to ensure strategic continuity, prevent regression, maintain design token purity, and uphold client-approved conventions.

---

## 1. Project Identity, Core Strategy & Governance

### Company & Founder Profile
* **Brand:** EL-GEORGE Contractors (formerly *El-George Architecture*).
* **Location:** Abuja Urban Area, Federal Capital Territory (FCT), Nigeria.
* **Founder & Lead Director:** Daniel George (Lead Designer & Project Director).
* **Core Differentiator:** Eliminating drawing-to-site disconnects through direct, hands-on founder oversight — zero subcontractor churn, FCDA regulatory compliance, and rigorous engineering testing.

### Current Strategic Model: Active Builds & Developments (Interim to Dual Model)
* **Interim Model:** 100% focused on active, ongoing builds in Abuja rather than stock portfolio images.
* **Long-Term Dual Model:** Evolution toward a running architectural and construction publication/blog combining active developments with completed milestone archives.
* **Active Abuja Sites (4 Active Dossiers):**
  1. **Guzape Hillside Villa:** Stepped granite topography (28° incline), stepped reinforced raft foundation, C30 concrete, active core and shear walls.
  2. **Katampe Extension Contemporary Triplex:** Level plateau topography, 1.8m pad footings with ground tie-beams, C25 concrete, structural columns in progress.
  3. **Maitama Diplomatic Modernization:** Flat urban plot, structural column and beam underpinning, structural retrofitting in progress.
  4. **Jabi Lakefront Villa:** High water-table waterfront plot, perimeter sheet piling and tanked reinforced basement raft, C35 waterproof concrete, retaining walls in progress.

---

## 2. Visual Identity & Design System Conventions

### Zero Stock Photography Rule
* **No Stock Images:** Under no circumstances should generic Unsplash/Pexels stock construction or villa photos be introduced.
* **Current Visual Standard:** High-precision Gold CAD Blueprint vector schematics and wireframe layouts rendered directly in SVG and CSS.
* **Gold CAD Aesthetic:** Grid background (`--blueprint-grid`, `--blueprint-grid-accent`), accent lines (`--blueprint-line-gold`), subtle technical labels. Gold is kept refined (`#c5a059` / `#dfb76c`), never overly bright or fluorescent, ensuring zero split focus.
* **Future Photo Transition:** As physical on-site progress photos are captured (excavation, rebar binding, slump tests, slab pours, Daniel George on site), they replace the vector wireframes. The container system (`.modal-media-slot`) is pre-styled with `width: 100%; height: 100%; object-fit: cover;` to accept standard `<img>` tags with zero CSS refactoring.

### 100% Design Token Purity
* **Strict Rule:** Never hardcode raw hex colors (`#...`), `rgb()`, or `rgba()` in custom CSS rules outside the `:root` block in `style.css`.
* **Palette:**
  * Backgrounds: `var(--navy)`, `var(--navy-dark)`, `var(--navy-surface)`, `var(--navy-card)`.
  * Accents & Text: `var(--gold)`, `var(--gold-w)`, `var(--gold-subtle)`, `var(--text-primary)`, `var(--text-secondary)`, `var(--muted)`.
  * Borders & States: `var(--border-subtle)`, `var(--border-gold)`, `var(--success-bg)`, `var(--success-border)`.

### Typography & Layout Restraint
* **Mobile Spacing & Clarity:** On mobile viewports (≤ 768px down to 375px), avoid text crowding. Remove redundant gold descriptions immediately following location tags.
* **Pills & Tags:** Keep tags minimal and functional (e.g., location pill, status pill). Do not use cluttered promotional tags like "Flagship Active Build".
* **Tab Labels:** Dossier tabs on `portfolio.html` must be strictly labeled: `Blueprint`, `Groundwork`, and `Specs`.
* **Card Footers:** Dossier card footers on `portfolio.html` must exclusively feature the direct WhatsApp consultation CTA (`Chat with Founder on WhatsApp`).
* **Desktop Top Bar:** Desktop `.top-bar` retains active territory districts on the left and FCDA accreditation on the right; do not place hotlines or email links in the desktop top bar.

---

## 3. Architecture & Functional Components

### Homepage (`index.html`) Architecture
* **2-Inlet Gateway Model:**
  * **Inlet 1 (Featured Active Spotlight):** Spotlight on the Guzape Hillside Villa featuring live progress bar, technical specifications, and a direct CTA to inspect the full technical dossier on `portfolio.html`. Keep this card clean — do not clutter it with inline milestone audit buttons.
  * **Inlet 2 (Dual-Path Gateway):** 
    * *Path A:* Active Construction Dossiers Hub (links to `portfolio.html`).
    * *Path B:* Consultation & Scope Estimator (links to `contact.html`).
* **Clean Footer & Shell:** The homepage does not contain `#milestoneModal`; deep technical audits belong on `portfolio.html`.

### Portfolio (`portfolio.html`) & Milestone Audit Engine
* **4 Dossier Cards:** Each dossier contains a tabbed switcher (`Blueprint`, `Groundwork`, `Specs`).
* **Milestone Lightbox (`#milestoneModal`):**
  * **Purpose:** The dedicated photo proof and field audit inspection engine.
  * **Data Store:** `MILESTONE_AUDIT_DATA` dictionary in `script.js` containing stages for all active sites with technical lab metrics (BS 8110, slump tests, compressive strengths, rock dowels, plate bearing tests).
  * **Accessibility (WAI-ARIA):** Full dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`), focus trapping on `Tab`/`Shift+Tab`, multi-channel dismissal (`Escape`, backdrop click, close button), and focus restoration to the triggering button.

### Cross-Page Synchronization
* **`about.html`:** Founder quotes and philosophy must remain grounded in active Abuja sites, featuring the live active field supervision card linking to `portfolio.html`.
* **`services.html`:** Architectural and construction service pillars must link to live site proofs via `.service-proof-badge`. Substructure and engineering phases must cite ongoing operations.
* **`contact.html`:**
  * **Form Integrity:** Never alter, remove, or break existing form input IDs (`#clientName`, `#clientPhone`, `#clientEmail`, `#estimatorType`, `#estimatorLocation`, `#clientDetails`, etc.).
  * **Dynamic URL Pre-Filling:** Supports non-destructive query param pre-selection via `?project=` and `?service=`.

---

## 4. Operational Workflow & Git Discipline

### Standard Session Workflow
1. **Context Initialization:**
   * Inspect `learnings.md` and `refinement-ideas.md` first before proposing changes.
   * Verify git status (`git status`, current branch).
2. **Brainstorm & Align First:**
   * Always brainstorm, discuss, and weigh options with the user before touching code.
   * Document new concepts and resolution logs into `refinement-ideas.md`.
3. **Implementation & Verification:**
   * Make surgical, minimal, non-destructive edits.
   * Maintain 100% token purity and responsive safety down to 375px.
   * Verify using available subagents (Dewey for audit/standards, binbash for verification, Ogechi for planning).
4. **Git Protocol:**
   * **Rule:** NEVER stage, commit, or push without explicit user consent. Always remind the user and list pending modifications first.
   * **PR Protocol:** Work on designated feature branches (e.g., `feat/projects-in-progress`). Do NOT open pull requests unless the user explicitly requests it after client sign-off.
   * **Learnings Update:** Record new learnings, design decisions, and architectural updates in `learnings.md` at the end of each session.

---

## 5. Changelog & Milestone Chronology

* **2026-09-10 / 2026-09-11:**
  * Created `feat/projects-in-progress` branch.
  * Phase 1: Re-architected `portfolio.html` into 4 Active Build Dossiers with Gold CAD blueprints and 3-tab layout (`Blueprint`, `Groundwork`, `Specs`).
  * Phase 2: Built Option A Milestone Inspection Lightbox with vector CAD wireframes and laboratory field logs for 10 completed stages.
  * Phase 3: Cross-site synchronization of `about.html`, `services.html`, and `contact.html`; streamlined homepage into 2-Inlet Gateway and cleaned up desktop top bar.
  * Homepage Refinement: Removed inline groundwork preview and modal markup from `index.html` to maintain a streamlined introductory gateway.
  * Established `refinement-ideas.md` and `learnings.md` as permanent knowledge assets.
  * Commit `887e5d5` pushed to `origin/feat/projects-in-progress` (PR held pending client sign-off).
