# SynoStack Campus — Website Image Generation Guide (38 Images)

This document reconciles the initial 26-image manifest in `public/images/IMAGE_MANIFEST.json` with the complete **38-image editorial photography plan** for **SynoStack Campus**.

> **Important Guidelines:**
> - **Do not generate images automatically.** Each image below is designed to be generated, reviewed, and approved separately in ChatGPT or Gemini image generation.
> - **Global Visual Standard:** Authentic documentary photography set in realistic **Indian educational and professional environments** — natural skin textures, ordinary smart-casual or college clothing, natural daylight, real notebooks/whiteboards/laptops, slightly imperfect lived-in desks, shallow editorial depth of field.
> - **Strictly Avoid:** Generic AI illustrations, glowing blue/teal futuristic graphics, neon holograms, floating UI charts, unrealistic plastic/airbrushed faces, exaggerated corporate stock poses, oversized luxury offices, or readable brand/product logos (especially confidential internal products).
> - **Zero 404 Policy:** `src/components/ui/editorial-image.tsx` only renders `<Image src={...} />` when the asset path is explicitly added to `APPROVED_IMAGE_PATHS` after you place the approved `.webp` file inside `public/images/`. Until then, the site renders clean architectural `#10243A` frames with **zero HTTP 404 network requests**.

---

## Summary Count

| Group | Count | Range |
|---|---:|---|
| Home & Public Editorial Pages | 10 | #01 – #10 |
| College Partnerships & Campus Collaboration | 3 | #11 – #13 |
| Supervised Project & Sandbox Experience | 3 | #14 – #16 |
| Authentication & Portal Panels | 2 | #17 – #18 |
| Unique Program Header Images (20 Tracks) | 20 | #19 – #38 |
| **Total Consolidated Assets** | **38** | **#01 – #38** |

---

## Complete 38-Image Manifest & Independent Prompts

### #01 — Hero Learning Studio
- **Exact filename:** `hero-learning-studio.webp`
- **Full relative path:** `public/images/home/hero-learning-studio.webp`
- **Page / Section:** `/` — Hero
- **Desktop dimensions:** `1600×1000` | **Mobile dimensions:** `800×500`
- **Aspect ratio:** `16:10` | **Focal point:** `center`
- **Priority:** `P0` | **Status:** `Pending Generation`
- **Alt text:** Illustrative Indian engineering students collaborating over laptops and handwritten architecture notes in a sunlit modern training studio.
- **Image Generation Prompt:**
  > Documentary editorial photograph of three Indian undergraduate engineering students in their early 20s wearing ordinary casual cotton shirts and kurtis, seated around a modest wooden table in a naturally lit modern Indian training studio, collaborating over an open laptop and handwritten system notes in a spiral notebook. Soft morning daylight from large side windows, natural skin textures, realistic candid focus, neutral warm-white and slate wall tones, subtle potted plant in background. Shot on 35mm lens, f/2.8, natural color grading, no logos on screens, no glowing graphics, no futuristic overlays, no exaggerated corporate smiles.

### #02 — Supervised Mentorship
- **Exact filename:** `supervised-mentorship.webp`
- **Full relative path:** `public/images/home/supervised-mentorship.webp`
- **Page / Section:** `/` — Internship Experience
- **Desktop dimensions:** `1200×900` | **Mobile dimensions:** `800×600`
- **Aspect ratio:** `4:3` | **Focal point:** `center`
- **Priority:** `P0` | **Status:** `Pending Generation`
- **Alt text:** Illustrative mentor reviewing a student's code structure and notebook notes during a calm one-on-one feedback session.
- **Image Generation Prompt:**
  > Candid documentary photograph of an Indian software mentor in her early 30s wearing a simple navy linen shirt pointing calmly at a handwritten flowchart in a notebook beside a male engineering student's open laptop in a bright, ordinary office study room. Natural window lighting, realistic skin pores and stray hairs, warm neutral wooden desk, stainless steel water bottle, coffee mug. Shot on 50mm lens, shallow depth of field, authentic editorial tones, zero readable brand logos, zero neon or futuristic effects.

### #03 — Roadmap Study Focus
- **Exact filename:** `roadmap-progression.webp`
- **Full relative path:** `public/images/home/roadmap-progression.webp`
- **Page / Section:** `/` — Six-Month Roadmap Accent
- **Desktop dimensions:** `1280×800` | **Mobile dimensions:** `800×500`
- **Aspect ratio:** `16:10` | **Focal point:** `left center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Illustrative student checking weekly learning milestones on a printed study sheet beside a laptop.
- **Image Generation Prompt:**
  > Close-up editorial photograph over the shoulder of an Indian college student wearing a simple grey sweatshirt reviewing a clean printed weekly study schedule with pencil checkmarks next to a laptop and highlighter on a plain wooden desk. Natural diffuse daylight from a classroom window, realistic hand texture, ordinary Indian student environment, muted navy and off-white aesthetic, no glowing icons, no artificial text artifacts.

### #04 — Practical Assessments Desk
- **Exact filename:** `practical-assessment.webp`
- **Full relative path:** `public/images/home/practical-assessment.webp`
- **Page / Section:** `/internship` — Assessment Process
- **Desktop dimensions:** `1440×810` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `16:9` | **Focal point:** `center`
- **Priority:** `P1` | **Status:** `Pending Generation`
- **Alt text:** Illustrative student working calmly through a practical coding and debugging evaluation on a laptop in a quiet room.
- **Image Generation Prompt:**
  > Documentary photograph of an Indian female computer science student wearing glasses and a muted teal kurta seated at a quiet library desk working intensely on a laptop beside an open blank lined notebook and black pen. Natural afternoon light, authentic unposed concentration, subtle bookshelf bokeh in background, realistic skin texture, ordinary wooden chairs, shot on 50mm lens, calm editorial tones, no futuristic overlays.

### #05 — How It Works Overview
- **Exact filename:** `workflow-whiteboard.webp`
- **Full relative path:** `public/images/home/workflow-whiteboard.webp`
- **Page / Section:** `/how-it-works` — Hero
- **Desktop dimensions:** `1600×900` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `16:9` | **Focal point:** `center`
- **Priority:** `P1` | **Status:** `Pending Generation`
- **Alt text:** Illustrative whiteboard session sketching modular project steps in a small Indian engineering workshop room.
- **Image Generation Prompt:**
  > Natural editorial photograph of two Indian instructors and a student standing beside a simple wall-mounted whiteboard with faint hand-drawn boxes and arrows during a quiet project planning discussion. Ordinary smart-casual attire, natural overhead and window lighting, slight marker smudges on whiteboard, realistic candid posture, shot on 35mm lens, muted colors, no fake UI graphics, no company logos.

### #06 — About Learning Philosophy
- **Exact filename:** `learning-philosophy.webp`
- **Full relative path:** `public/images/about/learning-philosophy.webp`
- **Page / Section:** `/about` — Mission Banner
- **Desktop dimensions:** `1440×810` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `16:9` | **Focal point:** `center`
- **Priority:** `P1` | **Status:** `Pending Generation`
- **Alt text:** Quiet sunlit modern Indian study library with wooden tables and bookshelves.
- **Image Generation Prompt:**
  > Architectural documentary photograph of a quiet, contemporary Indian college library reading hall with long natural wood tables, simple metal chairs, bookshelves filled with ordinary technical books, and soft morning sunlight streaming through tall windows. Calm atmosphere, realistic worn textures, no luxury marble or exaggerated glass chandeliers, balanced slate-white-navy palette, shot on 24mm lens, no people posing.

### #07 — About Mentor Standard
- **Exact filename:** `practitioner-review.webp`
- **Full relative path:** `public/images/about/practitioner-review.webp`
- **Page / Section:** `/about` — Quality Standards
- **Desktop dimensions:** `1200×900` | **Mobile dimensions:** `800×600`
- **Aspect ratio:** `4:3` | **Focal point:** `center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Illustrative engineer reviewing handwritten technical evaluation notes beside a closed laptop.
- **Image Generation Prompt:**
  > Documentary still-life editorial photograph of an ordinary Indian engineer's hands writing structured review notes with a ballpoint pen in a plain notebook next to a matte silver laptop, ceramic teacup, and reading glasses on a light oak desk. Soft overcast daylight, crisp realistic paper grain and shadows, restrained calm palette, no logos, no glowing elements.

### #08 — Program Catalog Banner
- **Exact filename:** `catalog-workspace.webp`
- **Full relative path:** `public/images/home/catalog-workspace.webp`
- **Page / Section:** `/programs` — Intro Accent
- **Desktop dimensions:** `1600×720` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `20:9` | **Focal point:** `center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Wide view of Indian students working independently across laptops in an organized modern lab.
- **Image Generation Prompt:**
  > Wide documentary photograph of a clean, modest Indian technology training room with four or five students spaced naturally at wooden desks working quietly on laptops and notebooks. Soft daylight, ordinary attire, matte neutral walls, subtle greenery near window, authentic unposed posture, natural color balance matching deep navy and muted teal accents, shot on 28mm lens, zero corporate stock aesthetic.

### #09 — Apply Page Editorial Banner
- **Exact filename:** `application-desk.webp`
- **Full relative path:** `public/images/home/application-desk.webp`
- **Page / Section:** `/apply` — Top Banner
- **Desktop dimensions:** `1440×720` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `2:1` | **Focal point:** `center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Illustrative college student carefully filling out an internship application on a laptop at home.
- **Image Generation Prompt:**
  > Candid documentary photograph of an Indian undergraduate student sitting at a simple study table near a balcony window at home filling out an application on a laptop, academic folder and pen beside him. Ordinary casual t-shirt, warm natural daylight, realistic lived-in Indian apartment background softly out of focus, shot on 50mm lens, authentic skin and lighting, no fake holograms.

### #10 — Certificate Verification Quiet Accent
- **Exact filename:** `verification-desk.webp`
- **Full relative path:** `public/images/home/verification-desk.webp`
- **Page / Section:** `/verify-certificate` — Header Accent
- **Desktop dimensions:** `1440×600` | **Mobile dimensions:** `800×400`
- **Aspect ratio:** `12:5` | **Focal point:** `center`
- **Priority:** `P3` | **Status:** `Pending Generation`
- **Alt text:** Minimal architectural desk symbolizing academic integrity and record verification.
- **Image Generation Prompt:**
  > Minimal documentary photograph of a clean navy folder, fountain pen, and plain white cardstock resting neatly on a dark wooden academic desk with soft angled daylight casting subtle shadows. No text, no fake seals, no government emblems, calm trustworthy editorial tone, shot on 50mm lens.

### #11 — College Partnership Hero
- **Exact filename:** `campus-leadership.webp`
- **Full relative path:** `public/images/partnerships/campus-leadership.webp`
- **Page / Section:** `/college-partnership` — Hero
- **Desktop dimensions:** `1600×1000` | **Mobile dimensions:** `800×500`
- **Aspect ratio:** `16:10` | **Focal point:** `center`
- **Priority:** `P0` | **Status:** `Pending Generation`
- **Alt text:** Illustrative academic coordinators and faculty reviewing structured curriculum folders around a conference table.
- **Image Generation Prompt:**
  > Documentary editorial photograph of two senior Indian college faculty members (a female principal in her late 40s wearing a subtle cotton saree and a male professor in a crisp light-blue shirt) seated across a simple meeting table with a training coordinator reviewing printed syllabus pages and a laptop. Bright natural room lighting, modest Indian college boardroom, realistic expressions, authentic skin textures, shot on 35mm lens, no exaggerated poses, no fake logos.

### #12 — Campus Seminar Session
- **Exact filename:** `faculty-coordination.webp`
- **Full relative path:** `public/images/partnerships/faculty-coordination.webp`
- **Page / Section:** `/college-partnership` — Coordination Section
- **Desktop dimensions:** `1200×900` | **Mobile dimensions:** `800×600`
- **Aspect ratio:** `4:3` | **Focal point:** `center`
- **Priority:** `P1` | **Status:** `Pending Generation`
- **Alt text:** Illustrative small group academic briefing with students listening attentively in an Indian seminar hall.
- **Image Generation Prompt:**
  > Candid documentary photograph inside an ordinary Indian engineering college seminar room showing 12–15 students seated in rows taking notes while a speaker stands near a plain whiteboard softly blurred in the distance. Natural daylight mixed with soft classroom lighting, realistic backpacks and water bottles, ordinary cotton clothes, shot on 35mm lens, restrained neutral tones, zero logos.

### #13 — Campus Courtyard Architecture
- **Exact filename:** `campus-walkway.webp`
- **Full relative path:** `public/images/partnerships/campus-walkway.webp`
- **Page / Section:** `/contact` & `/college-partnership` — Closing Visual
- **Desktop dimensions:** `1440×810` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `16:9` | **Focal point:** `center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Calm architectural walkway of an Indian engineering college campus during late morning.
- **Image Generation Prompt:**
  > Architectural documentary photograph of a clean shaded brick-and-concrete walkway at an Indian engineering college campus with mature trees, natural morning light, and two students carrying backpacks walking casually in the far background. Realistic modest Indian campus architecture (not ultra-luxury glass campus), crisp natural colors, shot on 28mm lens, no readable signage.

### #14 — Sandbox Project Collaboration
- **Exact filename:** `sandbox-collaboration.webp`
- **Full relative path:** `public/images/projects/sandbox-collaboration.webp`
- **Page / Section:** `/` — Industry Project Experience
- **Desktop dimensions:** `1440×810` | **Mobile dimensions:** `800×450`
- **Aspect ratio:** `16:9` | **Focal point:** `center`
- **Priority:** `P0` | **Status:** `Pending Generation`
- **Alt text:** Illustrative software project team reviewing sprint cards and code structure together on laptops.
- **Image Generation Prompt:**
  > Natural documentary photograph of two Indian junior developers and a lead mentor seated around a wooden worktable comparing notes on two open laptops and simple index cards outlining sprint tasks. Modest bright tech workspace, ordinary casual shirts, soft natural daylight, authentic unposed focus, no neon screen glow, no confidential UI text, no logos, shot on 35mm lens.

### #15 — Code Review Session
- **Exact filename:** `code-review-pair.webp`
- **Full relative path:** `public/images/projects/code-review-pair.webp`
- **Page / Section:** `/live-projects` — Engineering Workflows
- **Desktop dimensions:** `1200×900` | **Mobile dimensions:** `800×600`
- **Aspect ratio:** `4:3` | **Focal point:** `center`
- **Priority:** `P1` | **Status:** `Pending Generation`
- **Alt text:** Illustrative pair-programming and pull-request review session between two Indian developers.
- **Image Generation Prompt:**
  > Candid over-the-shoulder documentary photograph of two Indian software interns discussing code logic on a single laptop monitor while one points with a pen at a sticky-note checklist beside the keyboard. Soft office daylight, muted realistic workspace background, authentic hand and clothing textures, shot on 50mm lens, shallow depth of field, unreadable generic screen content.

### #16 — Testing & Analytics Review
- **Exact filename:** `qa-analytics-desk.webp`
- **Full relative path:** `public/images/projects/qa-analytics-desk.webp`
- **Page / Section:** `/live-projects` — Data & QA Workflows
- **Desktop dimensions:** `1200×900` | **Mobile dimensions:** `800×600`
- **Aspect ratio:** `4:3` | **Focal point:** `center`
- **Priority:** `P2` | **Status:** `Pending Generation`
- **Alt text:** Illustrative trainee validating workflow test cases on a laptop and smartphone side by side.
- **Image Generation Prompt:**
  > Documentary photograph of an Indian woman software tester wearing a simple olive blouse comparing a generic test checklist in a notebook against a laptop and an Android smartphone resting on a clean desk. Natural daylight, calm realistic workspace, natural skin texture, zero logos or brand-specific product screens, shot on 50mm lens.

### #17 — Student Portal Auth Desk
- **Exact filename:** `portal-desk.webp`
- **Full relative path:** `public/images/auth/portal-desk.webp`
- **Page / Section:** `/student/login` & `/student/register` — Side Panel
- **Desktop dimensions:** `960×1200` | **Mobile dimensions:** `N/A (hidden on mobile)`
- **Aspect ratio:** `4:5` | **Focal point:** `center`
- **Priority:** `P0` | **Status:** `Pending Generation`
- **Alt text:** Calm architectural study desk with notebook and laptop in soft morning daylight.
- **Image Generation Prompt:**
  > Vertical editorial documentary photograph of a quiet minimalist study desk next to a tall window in an Indian apartment or studio: matte dark laptop, plain hardcover navy notebook, black pen, ceramic mug, soft angled daylight against an off-white plaster wall. Restrained calm palette matching deep navy #10243A and muted teal #137F78, no people, no text, no neon.

### #18 — Institutional Portal Auth Panel
- **Exact filename:** `institutional-desk.webp`
- **Full relative path:** `public/images/auth/institutional-desk.webp`
- **Page / Section:** `/partner/login` — Optional Side Panel
- **Desktop dimensions:** `960×1200` | **Mobile dimensions:** `N/A (hidden on mobile)`
- **Aspect ratio:** `4:5` | **Focal point:** `center`
- **Priority:** `P3` | **Status:** `Pending Generation`
- **Alt text:** Quiet academic meeting corner with wooden table and reference binders.
- **Image Generation Prompt:**
  > Vertical architectural documentary photograph of a neat quiet corner of an Indian academic coordinator's office: solid wood desk, subtle stack of bound academic reports, desk lamp switched off, window blinds casting soft daylight lines. Calm trustworthy mood, muted slate and navy tones, shot on 50mm lens, zero logos or visible names.

---

### Unique Program Header Images (#19 – #38 · All 20 Academic Tracks)

> All 20 program images share consistent framing: **`1280×800` desktop (`800×500` mobile), `16:10` aspect ratio, `center` focal point, no overlaid text/logos/futuristic HUDs.**

#### #19 — Artificial Intelligence
- **Filename:** `artificial-intelligence.webp` | **Path:** `public/images/programs/artificial-intelligence.webp` | **Priority:** `P0`
- **Alt text:** Illustrative AI engineering study setup with Indian trainee reviewing model notes and Python code.
- **Prompt:** `Documentary editorial photograph of an Indian computer science student at a wooden desk reviewing handwritten probability equations beside a laptop showing unfocused neutral code editors. Soft daylight, casual cotton shirt, realistic studio environment, natural skin texture, 35mm lens, zero glowing brains, zero blue holograms.`

#### #20 — Generative AI and AI Agents
- **Filename:** `generative-ai-agents.webp` | **Path:** `public/images/programs/generative-ai-agents.webp` | **Priority:** `P1`
- **Alt text:** Illustrative workflow diagramming desk for structured language model evaluation.
- **Prompt:** `Documentary photograph of two Indian engineering trainees sketching a simple flow diagram on grid paper next to open laptops in a calm bright workspace. Ordinary attire, natural window lighting, honest candid focus, muted slate and teal palette, 35mm lens, no neon AI motifs or futuristic floating icons.`

#### #21 — Machine Learning
- **Filename:** `machine-learning.webp` | **Path:** `public/images/programs/machine-learning.webp` | **Priority:** `P1`
- **Alt text:** Illustrative machine learning study desk with notebook graphs and laptop.
- **Prompt:** `Editorial documentary photograph of an Indian trainee sitting near a window drawing simple pencil scatter plots and evaluation notes in an open notebook next to a matte laptop. Natural daylight, calm home-studio vibe, realistic paper and hand textures, 50mm lens, zero artificial glowing charts.`

#### #22 — Data Science
- **Filename:** `data-science.webp` | **Path:** `public/images/programs/data-science.webp` | **Priority:** `P1`
- **Alt text:** Illustrative statistical modeling desk with books and laptop in soft light.
- **Prompt:** `Natural documentary photograph of a quiet Indian study table holding a statistics textbook, handwritten calculation sheet, calculator, and open laptop with an Indian student working calmly in the mid-ground. Soft overcast window light, authentic textures, 50mm lens, no glowing visuals.`

#### #23 — Data Analytics
- **Filename:** `data-analytics.webp` | **Path:** `public/images/programs/data-analytics.webp` | **Priority:** `P0`
- **Alt text:** Illustrative Indian analyst reviewing structured spreadsheets and business notes at a clean desk.
- **Prompt:** `Documentary editorial photograph of an Indian female graduate wearing a plain beige kurta reviewing printed summary tables and taking notes beside a laptop in a bright ordinary office room. Natural daylight, realistic hair and skin textures, wooden desk, ceramic cup, 50mm lens, zero neon dashboards.`

#### #24 — Computer Science and IT Fundamentals
- **Filename:** `cs-it-fundamentals.webp` | **Path:** `public/images/programs/cs-it-fundamentals.webp` | **Priority:** `P2`
- **Alt text:** Illustrative student studying core computer science textbooks and algorithm sketches.
- **Prompt:** `Candid documentary photograph of an Indian undergraduate student studying open algorithms notes and drawing a tree diagram with a pen beside a closed notebook and laptop in a quiet college library. Soft daylight, casual attire, natural colors, 35mm lens.`

#### #25 — Full Stack Web Development
- **Filename:** `full-stack-web-development.webp` | **Path:** `public/images/programs/full-stack-web-development.webp` | **Priority:** `P0`
- **Alt text:** Illustrative full-stack developer workstation with laptop, external monitor, and clean desk notes.
- **Prompt:** `Documentary editorial photograph of an Indian software developer in his mid-20s wearing a plain dark-teal t-shirt working at a simple wooden desk with a laptop and a second matte monitor positioned at an angle (generic dark code softly out of focus), paper wireframes beside the keyboard. Natural daylight, realistic ordinary office room, 35mm lens, zero neon LED strips.`

#### #26 — MERN Stack Development
- **Filename:** `mern-stack-development.webp` | **Path:** `public/images/programs/mern-stack-development.webp` | **Priority:** `P2`
- **Alt text:** Illustrative JavaScript web development desk with two trainees discussing API notes.
- **Prompt:** `Candid documentary photograph of two Indian web engineering students comparing notes in a spiral pad beside a single open laptop in a bright modest coworking table. Casual shirts, realistic sunlight, honest unposed expressions, 35mm lens, no visible brand names.`

#### #27 — Java and Spring Boot
- **Filename:** `java-spring-boot.webp` | **Path:** `public/images/programs/java-spring-boot.webp` | **Priority:** `P1`
- **Alt text:** Illustrative backend engineering study desk showing calm architecture notebook planning.
- **Prompt:** `Editorial documentary photograph of an Indian backend engineer working quietly on a matte laptop beside a thick technical reference book and handwritten database table sketches on lined paper. Bright natural window lighting, neutral plaster wall, authentic workspace details, 50mm lens.`

#### #28 — Python Development
- **Filename:** `python-development.webp` | **Path:** `public/images/programs/python-development.webp` | **Priority:** `P2`
- **Alt text:** Illustrative Python software development workspace with natural daylight.
- **Prompt:** `Natural documentary photograph of an Indian female student typing calmly on a laptop at a clean home desk beside a water glass, sticky notes, and a plain navy notebook. Morning window light, ordinary sweatshirt, realistic textures, 50mm lens, no futuristic glow.`

#### #29 — Salesforce Development and Administration
- **Filename:** `salesforce-development.webp` | **Path:** `public/images/programs/salesforce-development.webp` | **Priority:** `P0`
- **Alt text:** Illustrative enterprise CRM configuration desk with process flowcharts and laptop.
- **Prompt:** `Documentary editorial photograph of an Indian professional in smart-casual attire reviewing a printed workflow diagram and mapping CRM permissions on paper beside a laptop in a quiet sunlit conference room. Neutral colors, authentic unposed focus, 35mm lens, zero corporate logos or trademarked cloud icons.`

#### #30 — Android Application Development
- **Filename:** `android-development.webp` | **Path:** `public/images/programs/android-development.webp` | **Priority:** `P2`
- **Alt text:** Illustrative mobile developer testing an application layout on a phone connected to a laptop.
- **Prompt:** `Close-up documentary photograph of an Indian developer holding a plain black smartphone plugged via USB cable into a laptop resting on a wooden desk, notebook with hand-drawn mobile screen boxes beside them. Soft daylight, authentic hand skin texture, 50mm lens, generic screen unfocused.`

#### #31 — Software Testing and Quality Assurance
- **Filename:** `software-testing-qa.webp` | **Path:** `public/images/programs/software-testing-qa.webp` | **Priority:** `P0`
- **Alt text:** Illustrative QA engineer checking edge-case test scenarios alongside a laptop and phone.
- **Prompt:** `Documentary editorial photograph of an Indian software QA engineer wearing glasses calmly reviewing a printed checklist with tiny ticks beside a laptop and two smartphones on a neat office table. Soft overcast daylight, honest focused expression, muted navy/slate surroundings, 50mm lens, no logos.`

#### #32 — Cybersecurity
- **Filename:** `cybersecurity.webp` | **Path:** `public/images/programs/cybersecurity.webp` | **Priority:** `P1`
- **Alt text:** Illustrative security analyst reviewing architectural threat notes in a well-lit room.
- **Prompt:** `Realistic documentary photograph of an Indian engineer reviewing a system checklist on a laptop in a calm, naturally lit modern office (NOT a dark hoodie hacker cliche). Plain collared shirt, printed network sketch pad, coffee mug, neutral walls, shot on 35mm lens, zero Matrix-style green code.`

#### #33 — Cloud Computing and DevOps
- **Filename:** `cloud-computing-devops.webp` | **Path:** `public/images/programs/cloud-computing-devops.webp` | **Priority:** `P1`
- **Alt text:** Illustrative engineer reviewing deployment checklists and pipeline notes calmly.
- **Prompt:** `Editorial documentary photograph of an Indian developer standing next to a corkboard/whiteboard noting simple deployment steps with a laptop tucked under one arm in a bright practical engineering room. Natural daylight, authentic casual attire, 35mm lens, zero glowing server-room sci-fi tropes.`

#### #34 — UI/UX Design
- **Filename:** `ui-ux-design.webp` | **Path:** `public/images/programs/ui-ux-design.webp` | **Priority:** `P2`
- **Alt text:** Illustrative Indian designer sketching clean paper wireframes next to a laptop and ruler.
- **Prompt:** `Overhead documentary photograph of an Indian designer's desk with pencil-drawn wireframe sketches on dot-grid paper, fineliner pens, steel ruler, muted color swatches, and the edge of a laptop. Soft diffused window light, realistic paper grain, calm editorial styling, 35mm lens.`

#### #35 — Digital Marketing
- **Filename:** `digital-marketing.webp` | **Path:** `public/images/programs/digital-marketing.webp` | **Priority:** `P0`
- **Alt text:** Illustrative digital strategist planning ethical content calendars with a team member.
- **Prompt:** `Candid documentary photograph of two Indian graduates sitting beside a sunlit café-free quiet office desk discussing a printed monthly content calendar and sticky notes beside a laptop. Ordinary casual clothes, warm natural light, authentic expressions, 35mm lens, zero social-media icons floating in the air.`

#### #36 — Business Development and Sales
- **Filename:** `business-development-sales.webp` | **Path:** `public/images/programs/business-development-sales.webp` | **Priority:** `P2`
- **Alt text:** Illustrative B2B professionals discussing strategy proposals around a modest wooden table.
- **Prompt:** `Documentary editorial photograph of two Indian professionals in neat smart-casual shirts having a calm, respectful conversation across a modest meeting table with printed proposal folders and two cups of tea. Soft daylight through blinds, realistic natural smiles without exaggeration, 35mm lens.`

#### #37 — HR and Operations
- **Filename:** `hr-and-operations.webp` | **Path:** `public/images/programs/hr-and-operations.webp` | **Priority:** `P3`
- **Alt text:** Illustrative operations coordinator organizing onboarding binders and schedules.
- **Prompt:** `Natural documentary photograph of an Indian woman coordinator wearing a crisp cotton kurta organizing labeled onboarding folders beside an open laptop and desk calendar in a tidy sunlit office. Realistic textures, calm posture, muted neutral tones, 50mm lens.`

#### #38 — Project Management
- **Filename:** `project-management.webp` | **Path:** `public/images/programs/project-management.webp` | **Priority:** `P2`
- **Alt text:** Illustrative project manager walking a small team through milestone timelines on a wall chart.
- **Prompt:** `Candid documentary photograph of an Indian project manager in his early 30s standing calmly next to a simple corkboard holding neatly arranged paper milestone cards while two seated trainees listen and take notes. Natural room lighting, realistic ordinary office interior, 35mm lens, no floating holographic timelines.`

---

## How to Activate an Image (Zero-404 Workflow)

1. Generate the approved image using the exact prompt above and export as `.webp` (recommended quality `80–85`, matching dimensions).
2. Save the file to the exact path listed in this guide (e.g., `public/images/home/hero-learning-studio.webp`).
3. Add that path (e.g., `"/images/home/hero-learning-studio.webp"`) to the `APPROVED_IMAGE_PATHS` set inside `src/components/ui/editorial-image.tsx` and update `"status": "approved"` in `public/images/IMAGE_MANIFEST.json`.
4. Commit and deploy — Next.js `<Image>` immediately serves the optimized photograph with zero layout shift.
