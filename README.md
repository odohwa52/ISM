# AI-Assisted Clinical Pre-Consultation QA Portal

A high-fidelity, interactive clinical application designed to optimize the pre-consultation flow. It reimagines the pre-consultation medical questionnaire process using a highly empathetic AI conversational model and an anti-cognitive-bias decision support clinical dashboard.

The application is fully localized in **English** and designed for clinical environments, showcasing how human-computer interaction (HCI) and artificial intelligence can resolve major clinical operational bottlenecks.

---

## 🛠️ The Core Problems Solved

### 1. Patient Experience: Reducing Questionnaire Friction
- **The Problem**: Traditional pre-consultation paper or digital forms (문진표) are long, static, and exhausting. Patients experience "form fatigue," leading to low-quality or incomplete diagnostic data.
- **Our Solution**: A warm, conversational AI pre-consultation interface that interviews the patient in a natural, empathetic manner, dynamically adjusting its questions based on active complaints and prior EHR history.

### 2. Clinical Experience: Combating Cognitive Bias & Omissions
- **The Problem**: Rushed clinicians under heavy cognitive loads suffer from *availability heuristic bias* (anchoring on top-of-mind diagnoses) and *anchoring bias*. Furthermore, standard forms fail to capture patient emotional anxieties or underlying psychological triggers.
- **Our Solution**: An intelligent Clinical Portal dashboard that translates unstructured dialogue into a standardized History of Present Illness (HPI) utilizing OLDCARTS parameters. It highlights **Bedside Empathy Insights** and runs an anti-bias **Diagnostic Checklist** categorizing conditions into *Common*, *Critical / Don't Miss* (to prevent high-risk diagnostic omissions), and *Rare / Easily Missed*.

### 3. Patient Trust: Bridging the "Dr. Google" Communication Gap
- **The Problem**: Modern patients often research symptoms online prior to their visit. They may feel anxious that the clinical team is not truly listening to their specific worries, leading to trust barriers.
- **Our Solution**: The conversational assistant actively captures patient fears (e.g., "Scared of a heart attack due to father's history") and secures them into the chart. The doctor dashboard surfaces these insights directly, equipping the clinician with a **Bedside Alignment Toolkit** containing a patient-friendly explanation card to address anxieties directly.

---

## 🚀 Key Features

### 🏥 Dual-View Interactive Console
- **Left Panel (Patient QA Companion)**: A simulated mobile interface providing a natural, empathetic pre-consultation conversational assessment. Includes real-time visual progress pills representing gathered parameters.
- **Right Panel (Clinician Suite)**: A real-time EHR feed translating the patient's narrative into medical-grade HPI documentation, decision support differentials, and patient education tools.

### 💬 Empathetic Dialogue Engine
- Natural language assessment covering core clinical parameters (onset, location, severity, triggers).
- Dynamic emotional recognition: captures medical anxieties and flags immediate bedside reassurance instructions for the clinician.
- Seamlessly connects with a local AI model (LM Studio on port 1234) with an automated high-fidelity simulation fallback for offline operations.

### 📋 AI-Structured Clinical HPI
- Automatically compiles unstructured patient dialogue into standardized, structured EHR text (CC & HPI) categorized by clinical parameters.

### 🧠 Decision Support Cognitive Shield
- Dynamic **Differential Diagnosis List** customized for each clinical profile.
- Explicit risk-badge checklist items for critical rule-out conditions (e.g., *Acute Coronary Syndrome*, *Acute Appendicitis*, *Stroke/TIA*) to prevent severe diagnostic omissions.
- Recommends targeted clinical tests and rule-out steps for the bedside team.

---

## 📁 File Structure

```text
ism-final/
├── index.html     # Main UI console holding Patient Companion and Clinician Suite
├── style.css      # Custom styling implementing a premium clinical light-mode design system
├── app.js         # Core application logic, mock clinical scenarios, and AI dialogue engine
├── plan.md        # Technical specification and feature plan
└── README.md      # This user guide
```

---

## 💻 Running the Portal

The application runs directly in any modern web browser without requiring complex build configurations.

1. Locate `index.html` in the root directory.
2. **Double-click `index.html`** or open it via a browser (Chrome, Safari, Edge).
3. (Optional) Run a lightweight local server for full functionality:
   ```bash
   npx serve .
   # or
   python3 -m http.server 8000
   ```
4. Choose one of the pre-loaded patient profiles at the top to begin!
