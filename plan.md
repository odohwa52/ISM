# Project Plan: AI-Assisted Clinical Pre-Consultation QA Portal

A high-fidelity clinical pre-consultation pre-screening system that addresses major operational friction points in healthcare onboarding and clinical reasoning.

## 1. Background & Clinical Pain Points

In standard clinical pre-screening processes, pre-consultation questionnaires (문진표) represent a significant friction point:
- **Pain Point 1 (Patient)**: Traditional digital or paper forms are tedious, static, and exhausting. Form fatigue leads to low-quality, rushed patient data.
- **Pain Point 2 (Clinician)**: Clinicians receive fragmented or unstructured symptom narratives. Under high cognitive loads, they suffer from *availability heuristic bias* (focusing on top-of-mind diagnoses) and *anchoring bias*, which can lead to critical diagnostic omissions.
- **Communication & Trust Gap**: Anxious patients frequently consult unverified online sources prior to their visits. When they feel their primary worries (e.g. cardiac history, severe fears) have not been listened to, it damages doctor-patient trust.

## 2. Portal Solution Core Features

The system bridges these gaps through a unified, intelligent pre-screening framework:

### A. Patient Companion Interface
- **Empathetic Conversational Assistant**: A friendly, professional AI chat assistant replaces boring check-boxes. The patient describes their symptoms naturally in their own words.
- **Dynamic Pre-Consultation Progress Extraction**: Features real-time visual progress pills representing core clinical parameters (Onset, Location, Severity, Triggers, Anxieties) which light up teal as details are shared.
- **Bedside Empathy & Reassurance**: When a patient shares specific anxieties (e.g., family disease history), the assistant validates their feelings and secures the concern in their chart.
- **Pre-Consultation QA Summary Card**: Upon completion, the patient receives a beautifully structured confirmation card outlining what was captured and shared, establishing patient peace of mind.

### B. Clinician Intelligence Suite
- **AI-Structured Pre-Consultation QA**: Translates the conversational transcript into medical-grade EHR text (Chief Complaint and a structured History of Present Illness utilizing OLDCARTS parameters).
- **Bedside Empathy Insights**: Highlights key patient anxieties and psychological concerns, preparing the clinician to deliver highly tailored, reassuring care.
- **Cognitive Shield (Diagnostic Checklist)**: Surfaced directly in the workflow to combat cognitive biases. It groups differentials into *Common*, *Critical / Don't Miss* (ruling out lethal conditions), and *Rare / Easily Missed*, listing tests and justifications.
- **Bedside Alignment Toolkit**: Generates an empathetic patient-friendly diagnostic breakdown sheet that the clinician can discuss or print directly for the patient, resolving alignment issues.

---

## 3. Technology Stack & Interface Architecture

- **Aesthetic**: Premium, responsive clinical Light Mode.
- **Languages**: HTML5, Vanilla CSS3 (glassmorphic panels, soft clinical borders, glowing states), and ES6+ JavaScript.
- **AI Integration**: Dual-connection architecture querying local LM Studio models (`http://localhost:1234/v1/chat/completions`) with an automated high-fidelity conversational simulation fallback for offline presentation.

---

## 4. UI/UX Design System (Clinical Light Mode)

- **Typography**: Inter & Outfit (imported from Google Fonts) for a modern, sleek medical layout.
- **Color Palette**:
  - Background: Muted clinical slate-gray (`#f8fafc`) with subtle gradient highlights.
  - Panels: Glossy white cards (`#ffffff`) with paper-thin borders (`rgba(15, 23, 42, 0.08)`) and high-end drop shadows.
  - Primary Branding: Clinical Teal and Mint (`#0d9488`, `#0f766e`, `#2dd4bf`) representing medical expertise and trust.
  - Alert States: Coral Red (`#ef4444`) for high-risk critical conditions, and Amber (`#f59e0b`) for active warnings.
- **Animations**: Pulsing typing indicators, glowing progress pill transitions, and smooth fade-in success states.

---

## 5. Development Timeline & Checklist

1. **Phase 1: Design System & Panel Grids** (Setting up index.html, custom light-mode CSS tokens)
2. **Phase 2: Database & Dialogue Routing** (Structuring EHR mock profiles and offline script fallbacks in app.js)
3. **Phase 3: Patient Companion Dialogue** (Empathetic chatbot, typing animation, HPI extraction checkmarks, dynamic conclusion)
4. **Phase 4: Clinician Suite Integration** (Clinical summaries, Bedside Empathy Alerts, Anti-Bias differentials checklists)
5. **Phase 5: Brand Polish & Dialogue Enrichment** (Terminology review, removing course references, enriching offline clinical narratives)
