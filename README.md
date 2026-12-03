# CareBridge AI — Explainable Readmission Risk & Agentic Care Coordination Platform

**CareBridge AI** is a full-stack Clinical Decision-Support and Post-Discharge Care Coordination Platform built to reduce avoidable 30-day hospital readmissions across high-acuity chronic cohorts (Heart Failure, Type-2 Diabetes, COPD, Chronic Kidney Disease).

---

## ✨ Key Architectural Pillars (3-Stage Hybrid AI)

1. **Stage 1 — Explainable Predictive ML (`Calibrated XGBoost + TreeSHAP`)**
   - Scores 30-day hospital readmission probability (`0–100%`) from clinical biomarkers, lab trends (`HbA1c`, `eGFR`, `LVEF`), length of stay, and prior utilization.
   - Displays transparent **TreeSHAP Feature Attributions** (`+%` and `-%` clinical drivers) and an interactive **"What-If" Counterfactual Clinical Simulator** so doctors can simulate intervention impact before discharge.

2. **Stage 2 — Mandatory Physician-in-the-Loop Safety Gate**
   - Prevents autonomous AI clinical actions. An Attending Physician must review the SHAP evidence and digitally **Approve** or **Override / Modify** the care plan, writing an immutable timestamped entry to the **Clinical Governance Audit Trail**.

3. **Stage 3 — Agentic Generative AI (`Google Gemini 2.5 Flash`) & 48-Hour Closed-Loop Care**
   - **6th-Grade Multilingual Discharge Studio:** Translates complex clinical discharge orders into plain-language patient guides in **English**, **Tamil (தமிழ்)**, and **Hindi (हिन्दी)** with **Voice Read-Aloud** and automated **WhatsApp / SMS / IVR** reminders.
   - **48-Hour Nurse Care Coordination SLA Queue:** Prioritizes high-risk discharges with live countdown timers and 3-step patient-specific intervention checklists.
   - **CareBridge Clinical Copilot:** Context-aware clinical AI assistant for SBAR handoffs, renal/glycemic medication safety checks, and cohort triage.
   - **Hospital CFO ROI & Bed-Capacity Ledger:** Live financial and bed-day recovery forecasting in Indian Rupees (`₹`).

---

## 🖥️ Core Application Modules

- **`Dashboard`** — Refined Glass (Dual Light Frosted Glass & Dark Obsidian Glass) executive and clinical triage command center with smooth number-scrolling KPI counters.
- **`Patient Registry (20)`** — Complete inpatient discharge cohort with risk-tier filtering, search, and live bedside patient intake (`+ New Patient`).
- **`Risk & SHAP Simulator`** — TreeSHAP attribution waterfall & interactive "What-If" clinical slider simulator.
- **`Patient Profile & Gate`** — 360° biomarker chart and mandatory Physician-in-the-Loop Safety Gate with immutable audit log.
- **`Care Coordination (8 High)`** — 48-hour post-discharge nurse outreach SLA queue and 3-step adherence checklist.
- **`Multilingual & Alerts`** — 6th-grade English / Tamil / Hindi discharge instructions, Web Speech Read-Aloud, and SMS/WhatsApp reminder dispatch.
- **`CareBridge Copilot`** — Gemini 2.5 Flash clinical assistant grounded in live patient and cohort context.
- **`Hospital ROI Ledger`** — Interactive hospital bed-capacity and financial savings simulator in INR (`₹`).

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Custom Dual-Theme Refined Glass Design System (`Outfit`, `Inter`, `JetBrains Mono`)
- **Backend:** Node.js, Express (`server.ts`), Vite Middleware
- **AI & ML Engine:** Calibrated XGBoost + TreeSHAP Attribution Engine + Google Gemini 2.5 Flash (`@google/genai`)

---

## 🚀 Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the full-stack development server (Port 3000):**
   ```bash
   npm run dev
   ```

4. **Production build:**
   ```bash
   npm run build
   npm start
   ```
