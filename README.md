# ZENITH — AI-Powered Software Architecture & Blueprint Platform

> **Final-Year Engineering Project (Session 2026–2027)**  
> **Institution:** Panipat Institute of Engineering & Technology (PIET), Samalkha (Affiliated to Kurukshetra University, Kurukshetra)  
> **Department:** Computer Science & Engineering (AI & DS)  
> **Project Team (Group G-32):**  
> • **Dheeraj Kaushik** (Roll No: 2823923) — `connect.with.deee@gmail.com`  
> • **Komal** (Roll No: 2823929) — `jasrotiakomal09@gmail.com`  
> **Faculty Supervision:** Dr. Naveen / Dr. Inderpreet Kaur (`inderpreet.bca@piet.co.in`)  
> **Published Research Paper:** *ZENITH: AI-Powered Software Architecture & Blueprint Platform*, International Journal of Innovative Research in Technology and Management (IJIRTM).

---

## 1. Project Overview & Value Proposition

In conventional software development, architectural planning is highly fragmented: architecture diagrams are drafted in drawing tools, database schemas in SQL workbenches, REST APIs in Postman collections, and hosting costs in spreadsheet calculators. When a product requirement changes, these disconnected tools drift out of sync.

**ZENITH** solves this by converting any natural-language software concept or pre-loaded industry preset into a synchronized, 7-layer technical blueprint in seconds.

### The 7 Synchronized Modules
1. **Requirement Analysis:** Project overview, target user roles with access hierarchies, prioritized functional requirements (Must/Should/Could Have), non-functional requirements (SLAs), constraints, assumptions, and acceptance criteria.
2. **System Architecture:** Interactive topology diagram rendered with Mermaid.js (zoom/pan/SVG export), component decomposition across tiers, data flow sequences, and technology trade-off evaluations.
3. **Database Design:** Normalized relational schema (3NF), detailed table and column catalogs, foreign key constraints, indexes, visual Mermaid ER diagram (ERD), and production-ready PostgreSQL/MySQL DDL generator.
4. **REST API Playground:** Postman-style endpoint explorer with HTTP verbs (GET, POST, PUT, DELETE, PATCH), parameter inspectors, JSON request body editor, real-time virtual response simulator (110–180ms latency), and one-click cURL generator.
5. **Cloud Cost Estimation:** Multi-variable infrastructure cost function ($C_{total} = \sum (N_i \times R_i) + (V_{out} \times R_{bw}) + C_{base}$), dynamic Low/Medium/High traffic tier toggles, AWS vs GCP vs Azure cost comparisons, itemized resource tables, and CSV export.
6. **Security & Compliance (STRIDE):** Microsoft STRIDE threat modeling (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) with severity badges, concrete technical mitigations, authentication policies, rate limiting, and regulatory compliance mapping.
7. **DevOps & Blueprint Export Center:** Production Dockerfile, `docker-compose.yml`, Kubernetes manifests (`deployment.yaml`, `service.yaml`), GitHub Actions CI/CD pipeline, `.env.example`, observability stack, disaster recovery RPO/RTO, and 1-click complete ZIP bundle export with confetti!

---

## 2. Key Architecture Principles

### Zero Central Database Architecture
As established in Section IV of the research paper: **ZENITH does not use a central database for itself**. All blueprint data is generated on-demand and maintained in-memory during active design sessions. This eliminates database connection latency, eliminates cold-starts, and ensures user privacy.

### Dual-Engine Synthesis Pipeline
External cloud AI APIs can suffer from HTTP 429 rate limits, network timeouts, or quota disruptions. ZENITH employs a resilient **dual-engine architecture**:
- **Engine 1: Live Generative AI Engine:** Integrates with Google GenAI (Gemini 2.5 Flash / 1.5 Flash) using structured JSON schema prompts.
- **Engine 2: Deterministic Fallback Engine:** If an API key is absent, rate-limited, or offline, the platform automatically activates the deterministic engine featuring industry domain templates and rule-based heuristics. This guarantees 100% uptime during college project evaluations and classroom vivas!

---

## 3. Technology Stack

- **Framework & Runtime:** Next.js 16 (App Router), React 19, TypeScript 5, Node.js 20+
- **Styling & UI:** Tailwind CSS, Executive Navy & Slate Design System
- **Icons & Visuals:** Lucide React, Framer Motion transitions
- **Diagram Engines:** Mermaid.js (SVG Flowcharts & ER Diagrams)
- **AI Integration:** Google GenAI / Gemini API v1beta
- **Export Packaging:** JSZip, FileSaver, Canvas-Confetti
- **DevOps Tools:** Docker, Docker Compose, Kubernetes, GitHub Actions

---

## 4. Getting Started Locally

### Prerequisites
- Node.js 20.x or higher
- npm 10.x or higher
- Git

### Installation
```bash
# 1. Clone or navigate to the project directory
cd Zenith

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional)
cp .env.example .env.local
```

### Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production
```bash
npm run build
npm start
```

---

## 5. Configuring the Gemini API Key

ZENITH works out-of-the-box in **Deterministic Fallback Mode** with zero configuration. To enable **Live Gemini AI generation**:

1. Obtain a free Gemini API key from [Google AI Studio](https://aistudio.google.com).
2. Option A (Server-side): Add your key to `.env.local`:
   ```bash
   GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
   ```
3. Option B (In-Browser UI): Click the **Settings** (gear icon) in the top-right navbar of the ZENITH app, paste your API key into the input field, and click **Save Settings**. The key is stored in browser memory only and never committed to Git.

---

## 6. Pre-Loaded Domain Verticals

Clicking any vertical preset auto-fills the prompt and generates a complete 7-layer blueprint:
1. **Smart University Hostel Management & Security Platform** (Group G-32 Showcase Test Case)
2. **E-Commerce Marketplace** (Multi-vendor catalog, inventory locking, checkout pipeline)
3. **Fintech & Digital Ledger** (Double-entry accounting, zero-loss ledger, fraud scoring)
4. **B2B SaaS Multi-Tenant Analytics** (Tenant isolation, subscription billing, API rate limiting)
5. **Healthcare AI & Telemedicine** (FHIR compliance, symptom triage, e-prescriptions)
6. **Ride Sharing & Geo-Dispatch** (H3 geospatial indexing, sub-second driver matching)
7. **Video Streaming & Content Delivery** (HLS adaptive bitrate, FFmpeg transcode, edge caching)

---

## 7. College Viva Voce Defense Cheat Sheet

| Question | Examiner's Focus | Model Answer |
| :--- | :--- | :--- |
| **Q1: Why no central DB?** | Architectural justification | ZENITH is an interactive planning tool, not a persistent CMS. In-memory state eliminates DB latency and avoids storing users' intellectual property. |
| **Q2: How does the fallback work?** | System reliability & fault tolerance | If Gemini returns HTTP 429 or is offline, ZENITH seamlessly falls back to the deterministic engine without breaking the user session. |
| **Q3: What is STRIDE?** | Cybersecurity depth | Microsoft threat-modeling mnemonic: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege. |
| **Q4: How is cloud cost estimated?** | Mathematical rigor | Multi-variable cost model: $C_{total} = \sum (N_i \times R_i) + (V_{out} \times R_{bw}) + C_{base}$, factoring compute, DB, cache, and outbound egress. |
| **Q5: How does the API playground test?** | Practical execution | Virtual simulation engine that parses request payloads, enforces schema constraints, and returns realistic headers and latency. |

---

## 8. Git Version Control & Backup Instructions

```bash
# Initialize and commit
git add .
git commit -m "feat: complete rebuild of ZENITH AI Software Architecture Platform - Group G-32"

# Push to your GitHub repository
git remote add origin https://github.com/your-username/zenith-architecture-platform.git
git branch -M main
git push -u origin main
```

---
*Created by Group G-32 • Panipat Institute of Engineering & Technology (PIET) • Academic Session 2026–2027*
