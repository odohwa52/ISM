/**
 * AI-Assisted Pre-Consultation QA Portal - Application Logic
 * Integrates with LM Studio on localhost:1234 with smart offline clinical rule fallbacks.
 * Designed for light-mode clinical aesthetics and strict interactive user testing.
 */

const app = {
  // Application State
  activeScenario: 'sarah',
  chatHistory: [],
  intakeStepCount: 0,
  lmStudioUrl: 'http://localhost:1234/v1/chat/completions',
  isLmStudioConnected: false,
  isGeneratingSummary: false,
  intakeComplete: false,

  // Scenario EHR Database (Mock Records)
  scenarios: {
    sarah: {
      name: 'Sarah Jenkins',
      age: 34,
      gender: 'Female',
      height: '168 cm',
      weight: '62 kg',
      allergies: 'Penicillin (Anaphylaxis)',
      medications: 'Albuterol Inhaler (PRN for asthma)',
      history: 'Mild intermittent asthma, GERD (treated with OTC antacids)',
      familyHistory: 'Father: Myocardial Infarction at age 52; Mother: Type 2 Diabetes',
      primaryComplaint: 'Chest pain',
      avatar: 'S',
      defaultWelcome: "Hello Sarah, I'm your AI Pre-Consultation Assistant. I see from your medical history that you have mild asthma. Can you describe what symptoms or health concerns brought you to the clinic today?",
      // Pre-baked clinical summary for zero-delay presentation fallback
      fallbackSummary: {
        cc: 'Acute substernal chest pain with radiation to the left shoulder (Onset 2 hours ago).',
        hpi: `<ul>
          <li><strong>Onset:</strong> Sudden onset, progressive substernal pressure initiated approximately 2 hours ago at rest (while seated).</li>
          <li><strong>Location:</strong> Primary retrosternal/substernal chest region, with mild radiation into the ipsilateral left shoulder. No radiation to the jaw or back.</li>
          <li><strong>Duration:</strong> Persistent, unremitting discomfort since onset.</li>
          <li><strong>Character:</strong> Sharp, localized squeezing sensation, distinctly exacerbated during deep inspiration.</li>
          <li><strong>Aggravating/Alleviating:</strong> Aggravated by respiratory excursion (deep inhalation and coughing); partially alleviated by sitting upright and leaning forward. Unresponsive to OTC antacids.</li>
          <li><strong>Severity:</strong> Graded 6/10 on the visual analog pain scale.</li>
        </ul>`,
        empathyTitle: 'Cardiac Anxieties (Paternal Myocardial Infarction History)',
        empathyText: 'Patient exhibits pronounced psychological anxiety concerning an acute coronary event, stemming from her father\'s massive myocardial infarction at age 52. She expressed explicit dread regarding a similar pathology. Incorporating immediate ECG and cardiac enzymes is critical to address her safety and relieve her anxiety.',
        patientFriendly: 'Sarah, we completely understand your anxiety regarding this chest pain, particularly given your father’s history with a heart attack. To guarantee your absolute safety, we are prioritizing rule-out diagnostics (including an immediate Electrocardiogram and serial cardiac Troponin blood tests). While retrosternal sharp pain at rest is frequently caused by benign factors like acute muscle strain or gastroesophageal acid reflux—both of which are highly treatable—ruling out any heart concerns first is our top clinical priority to keep you completely safe.',
        differentials: [
          {
            name: 'Gastroesophageal Reflux Disease (GERD) Exacerbation',
            category: 'common',
            badge: 'Common',
            why: 'Patient has an active history of GERD. Severe acid reflux can mimic classic angina, presenting with sharp, burning retrosternal discomfort aggravated by lying flat.',
            tests: ['PPI Response Trial', 'Upper Endoscopy (if refractory)'],
            checklist: ['Assess acid reflux medication history', 'Check response to oral antacids']
          },
          {
            name: 'Musculoskeletal Chest Pain (Costochondritis)',
            category: 'common',
            badge: 'Common',
            why: 'Pain is sharp and distinctly aggravated by respiratory movements (coughing/deep breaths), highly classic for chest wall inflammation.',
            tests: ['Physical palpation of costochondral joints'],
            checklist: ['Perform chest wall palpation test', 'Assess for recent physical strain']
          },
          {
            name: 'Acute Coronary Syndrome (ACS) / Angina',
            category: 'critical',
            badge: 'Critical / Don\'t Miss',
            why: 'Substernal chest pain with paternal history of early myocardial infarction (age 52). Immediate ECG and cardiac enzymes are mandatory to rule out acute ischemia.',
            tests: ['12-Lead Electrocardiogram (ECG) immediately', 'Serial Serum Troponin I / T levels'],
            checklist: ['Acquire 12-lead ECG within 10 minutes', 'Draw blood for baseline Troponin', 'Check blood pressure & pulse symmetry']
          },
          {
            name: 'Pericarditis',
            category: 'rare',
            badge: 'Rare / Easily Missed',
            why: 'Sharp chest pain worsening on inspiration and relieved by sitting forward. Requires friction rub assessment.',
            tests: ['Echocardiogram', 'ECG showing diffuse ST-elevation'],
            checklist: ['Listen for pericardial friction rub', 'Review ECG for diffuse ST elevations']
          }
        ]
      },
      // Scripted dialogue turns for sequential test users (Enriched 4-turn realistic flow)
      presetResponses: [
        { label: "It's a sudden, sharp chest pain that started 2 hours ago.", text: "It's a sudden, sharp chest pain that started about 2 hours ago while I was sitting down." },
        { label: "It is in the center behind my breastbone and left shoulder.", text: "It's right in the center behind my breastbone, and it spreads slightly to my left shoulder. It doesn't go to my jaw or back." },
        { label: "It feels like a 6/10 pressure. I'm scared it's a heart attack.", text: "It feels like a sharp, tight squeezing pressure. I would rate it about a 6 out of 10. Honestly, I am terrified it's a heart attack—my dad had a massive heart attack at age 52." },
        { label: "It hurts more when I breathe deeply or cough.", text: "It hurts much more when I breathe in deeply or cough. Leaning forward and sitting upright seems to make it feel a tiny bit better." }
      ]
    },
    marcus: {
      name: 'Marcus Vance',
      age: 45,
      gender: 'Male',
      height: '175 cm',
      weight: '84 kg',
      allergies: 'Penicillin (Severe Urticaria / Hives)',
      medications: 'Lisinopril 10mg (Daily for Hypertension)',
      history: 'Hypertension (managed), occasional alcohol use',
      familyHistory: 'Father: Colon Cancer at age 60; Mother: Hypertension',
      primaryComplaint: 'Abdominal pain',
      avatar: 'M',
      defaultWelcome: "Hello Marcus, I'm your AI Pre-Consultation Assistant. I see you are taking Lisinopril for high blood pressure. Can you tell me what abdominal symptoms you are experiencing today?",
      fallbackSummary: {
        cc: 'Acute progressive right lower quadrant (RLQ) abdominal pain.',
        hpi: `<ul>
          <li><strong>Onset:</strong> Gradual onset initiated last night, steadily worsening over the course of 12 hours.</li>
          <li><strong>Location:</strong> Commenced as a dull ache in the periumbilical region, migrated to the right lower quadrant (RLQ) over the last 4 hours.</li>
          <li><strong>Duration:</strong> Constant, progressive, unremitting discomfort.</li>
          <li><strong>Character:</strong> Initially a diffuse, visceral dull ache; now localized, sharp, somatic, and severe.</li>
          <li><strong>Aggravating/Alleviating:</strong> Aggravated by respiratory excursion, coughing (positive cough sign), walking, or sudden movements. Slightly relieved only by lying completely supine and static.</li>
          <li><strong>Severity:</strong> Rated 7/10 on the visual analog pain scale.</li>
        </ul>`,
        empathyTitle: 'Surgical Phobia & Hospital Avoidance',
        empathyText: 'Patient exhibits significant medical avoidance and extreme anxiety regarding emergency surgical interventions or inpatient hospitalization. He admitted delaying evaluation due to "fear of the operating room." Bedside management should focus on detailing highly safe, minimally invasive laparoscopic methods to increase patient trust and compliance.',
        patientFriendly: 'Marcus, we completely hear your concerns about needing surgery. Lower right abdominal pain can indeed point to appendicitis, but it can also be simpler gastrointestinal irritations. We are going to prioritize an ultrasound or a gentle CT scan first to understand exactly what is happening inside. If it does turn out to be appendicitis, rest assured that modern surgical treatments are incredibly safe, routine, and often performed laparoscopically using tiny keyhole incisions, allowing patients to recover and return home almost immediately.',
        differentials: [
          {
            name: 'Acute Appendicitis',
            category: 'critical',
            badge: 'Critical / Don\'t Miss',
            why: 'Classic migration of pain from periumbilical to right lower quadrant (McBurney\'s point), accompanied by low-grade nausea and severe guarding.',
            tests: ['Abdominal Ultrasound', 'Abdominal/Pelvic CT Scan with IV contrast'],
            checklist: ['Check for rebound tenderness (McBurney\'s point)', 'Perform CBC to evaluate WBC leukocytosis', 'Assess for low-grade fever']
          },
          {
            name: 'Gastroenteritis',
            category: 'common',
            badge: 'Common',
            why: 'Diffuse crampy abdominal pain with nausea. However, appendicitis must be fully ruled out first due to localization of pain.',
            tests: ['Stool culture', 'Electrolyte evaluation'],
            checklist: ['Assess frequency of bowel movements', 'Check for hyperactive bowel sounds']
          },
          {
            name: 'Diverticulitis',
            category: 'rare',
            badge: 'Rare / Easily Missed',
            why: 'Typically presents in left lower quadrant, but can present on the right (cecal diverticulitis), particularly in younger patients.',
            tests: ['CT Scan of the Abdomen'],
            checklist: ['Assess inflammatory markers (CRP)', 'Inquire about history of diverticular disease']
          }
        ]
      },
      presetResponses: [
        { label: "My stomach has been hurting since last night.", text: "My stomach has been hurting really badly. It started last night as a dull ache around my belly button." },
        { label: "It has migrated to the right lower side and gotten sharper.", text: "Yes, it migrated down to my right lower side, and now it feels much sharper and more constant. It doesn't spread anywhere else." },
        { label: "It is a 7/10 pain with nausea. I'm terrified of emergency surgery.", text: "I rate it a 7 out of 10. I feel quite nauseated and have no appetite. Honestly, I'm absolutely terrified of needing emergency surgery—I've never been hospitalized before and it makes me panic." },
        { label: "It hurts a lot to walk or cough. Lying still helps.", text: "Every single step I take jolts my right side, and coughing makes me double over. I'm just trying to lie completely still in the bed." }
      ]
    },
    elena: {
      name: 'Elena Rostova',
      age: 28,
      gender: 'Female',
      height: '162 cm',
      weight: '55 kg',
      allergies: 'Sulfa Drugs (Mild rash)',
      medications: 'Combined Oral Contraceptive Pill (Daily)',
      history: 'Seasonal allergic rhinitis',
      familyHistory: 'Mother: Severe debilitating Migraines; Uncle: Stroke at age 58',
      primaryComplaint: 'Severe migraine headache',
      avatar: 'E',
      defaultWelcome: "Hello Elena, I'm your AI Pre-Consultation Assistant. I see you are taking oral contraceptives. Can you tell me more about this headache and when it started?",
      fallbackSummary: {
        cc: 'Severe left unilateral pulsating hemicrania with transient visual aura.',
        hpi: `<ul>
          <li><strong>Onset:</strong> Acute onset initiated 5 hours ago, preceded immediately by a 20-minute visual aura (scintillating scotoma / flashing zigzag lights) and transient lightheadedness.</li>
          <li><strong>Location:</strong> Strictly unilateral, localized to the left frontotemporal and retro-orbital regions.</li>
          <li><strong>Duration:</strong> Persistent, severe pulsating pain, worsening since onset.</li>
          <li><strong>Character:</strong> Pulsating, throbbing, rhythmic headache.</li>
          <li><strong>Aggravating/Alleviating:</strong> Severely aggravated by photophobia (ambient/screen glare) and phonophobia (noises). Partially relieved strictly by lying supine in a sensory-deprived (dark/silent) room with a cold compress.</li>
          <li><strong>Severity:</strong> Rated 8/10 on the visual analog pain scale.</li>
        </ul>`,
        empathyTitle: 'Stroke Anxiety (Birth Control Vascular Risk Factor)',
        empathyText: 'Patient exhibits severe acute anxiety regarding a transient ischemic attack (TIA) or cerebrovascular hemorrhage, catalyzed by her concurrent combined oral contraceptive pill use and a family history of early stroke. She is terrified that the visual aura (flashing lights) indicates a stroke. Clear neurological assessment and an explanation of benign migraine aura vasoconstriction are essential to reassure her.',
        patientFriendly: 'Elena, we completely understand how scary these symptoms are, especially given your contraceptive medication and family stroke history. The flashing zigzag lights you experienced are called a "migraine aura"—a very common, temporary neurological wave that frequently precedes severe headaches, and is completely benign. However, to guarantee your absolute safety, Dr. Patel will conduct a thorough neurological screening to fully rule out any blood vessel concerns, and immediately provide prescription-strength migraine relievers to help you get out of pain quickly.',
        differentials: [
          {
            name: 'Classic Migraine with Aura',
            category: 'common',
            badge: 'Common',
            why: 'Unilateral pulsating headache preceded by visual scintillating scotoma (aura), with strong maternal migraine history.',
            tests: ['Clinical Neurological Examination'],
            checklist: ['Evaluate cranial nerves & reflexes', 'Check visual field symmetry', 'Assess for neck stiffness / meningeal signs']
          },
          {
            name: 'Stroke / TIA (Transient Ischemic Attack)',
            category: 'critical',
            badge: 'Critical / Don\'t Miss',
            why: 'Acute neurological symptoms (visual aura, dizziness) in a female patient taking combined oral contraceptives, which slightly elevate thrombotic risk.',
            tests: ['Urgent Brain MRI/MRA or CT Head', 'Neurology consult'],
            checklist: ['Perform NIH Stroke Scale (NIHSS) assessment', 'Confirm absence of sudden unilateral weakness or slurred speech']
          },
          {
            name: 'Subarachnoid Hemorrhage (SAH)',
            category: 'critical',
            badge: 'Critical / Don\'t Miss',
            why: 'High-severity headache of sudden onset. Needs to be differentiated from a migraine to prevent missing an aneurysmal leak.',
            tests: ['Non-contrast CT Head', 'Lumbar Puncture (if CT negative but high suspicion)'],
            checklist: ['Assess if this is the "worst headache of life" (Thunderclap)', 'Check for photophobia & nuchal rigidity']
          }
        ]
      },
      presetResponses: [
        { label: "I have a headache that started after seeing flashing lights.", text: "It started about 5 hours ago. It began after I saw some weird flashing zigzag lights in my eyes for 20 minutes." },
        { label: "It is a throbbing pain behind my left eye and temple.", text: "It is a terrible, throbbing pain that is entirely on the left side of my head, right behind my left eye and temple." },
        { label: "It is an 8/10. Light is blinding. I'm scared it's a stroke.", text: "It's at least an 8 out of 10. The light in this room is blinding and makes me extremely nauseous. Honestly, because my uncle had a stroke and I take birth control, I'm terrified this visual aura is a warning sign of a stroke or brain bleed." },
        { label: "No neck stiffness. Darkness and a cold compress helps.", text: "No neck stiffness or numbness, and I can speak fine. Lying down in a pitch-black, silent room with a cold compress is the only thing that slightly helps. Nothing I took at home is working." }
      ]
    }
  },

  // 1. Initialize the Application
  init: function() {
    console.log("Pre-Consultation QA Portal initialized.");
    this.checkLMStudioConnection();
    this.loadScenario('sarah');
    this.setupEventListeners();
  },

  // 2. Setup Event Listeners
  setupEventListeners: function() {
    const inputField = document.getElementById('chat-input-field');
    if (inputField) {
      inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleUserMessage();
        }
      });
    }
  },

  // 3. Ping LM Studio on localhost:1234 to verify connection status
  checkLMStudioConnection: async function() {
    try {
      const response = await fetch('http://localhost:1234/v1/models', {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      if (response.ok) {
        this.isLmStudioConnected = true;
        console.log("LM Studio Connected successfully!");
        this.updateAIStatusBadge(true);
      } else {
        throw new Error("Port open but non-ok response");
      }
    } catch (error) {
      this.isLmStudioConnected = false;
      this.updateAIStatusBadge(false);
    }
  },

  // Update header/status elements based on AI availability
  updateAIStatusBadge: function(connected) {
    const tag = document.getElementById('ai-status-tag');
    if (tag) {
      if (connected) {
        tag.innerHTML = `<span class="status-dot" style="background-color: var(--success); animation: pulse-green 1.5s infinite;"></span> AI Connected`;
        tag.style.borderColor = 'var(--success-border)';
        tag.style.color = 'var(--success)';
        tag.style.background = 'var(--success-bg)';
      } else {
        tag.innerHTML = `<span class="status-dot" style="background-color: var(--warning); animation: pulse-warning-glow 1.5s infinite;"></span> Simulation Mode`;
        tag.style.borderColor = 'var(--warning-border)';
        tag.style.color = 'var(--warning)';
        tag.style.background = 'var(--warning-bg)';
      }
    }
  },

  // Helper to update the Intake Progress Tracker pills
  updateProgressPills: function(params) {
    const pillOnset = document.getElementById('pill-onset');
    const pillLocation = document.getElementById('pill-location');
    const pillSeverity = document.getElementById('pill-severity');
    const pillTriggers = document.getElementById('pill-triggers');
    const pillAnxieties = document.getElementById('pill-anxieties');

    if (pillOnset && params.onset) pillOnset.classList.add('completed');
    if (pillLocation && params.location) pillLocation.classList.add('completed');
    if (pillSeverity && params.severity) pillSeverity.classList.add('completed');
    if (pillTriggers && params.triggers) pillTriggers.classList.add('completed');
    if (pillAnxieties && params.anxieties) pillAnxieties.classList.add('completed');
  },

  // Helper to reset progress pills
  resetProgressPills: function() {
    const pills = ['pill-onset', 'pill-location', 'pill-severity', 'pill-triggers', 'pill-anxieties'];
    pills.forEach(pillId => {
      const el = document.getElementById(pillId);
      if (el) el.classList.remove('completed');
    });
  },

  // 4. Load a specific Patient Scenario (Strict Wiping & Resets)
  loadScenario: function(scenarioId) {
    this.activeScenario = scenarioId;
    this.chatHistory = [];
    this.intakeStepCount = 0;
    this.intakeComplete = false;

    // Reset progress pills UI
    this.resetProgressPills();

    // Reset Chat History UI DOM completely (Fixes the accumulation bug!)
    const chatHistory = document.getElementById('chat-history');
    if (chatHistory) {
      chatHistory.innerHTML = '';
    }

    // Update Scenario Buttons CSS class
    document.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    const activeBtn = document.getElementById(`btn-scenario-${scenarioId}`);
    if (activeBtn) activeBtn.classList.add('active');

    const profile = this.scenarios[scenarioId];

    // Load EHR Data into Clinician Dashboard
    document.getElementById('ehr-name').innerText = profile.name;
    document.getElementById('ehr-demo').innerText = `${profile.age} Y/O ${profile.gender}, ${profile.height}, ${profile.weight}`;
    
    const allergyEl = document.getElementById('ehr-allergies');
    allergyEl.innerText = profile.allergies;
    if (profile.allergies.toLowerCase().includes('severe') || profile.allergies.toLowerCase().includes('anaphylaxis')) {
      allergyEl.className = 'ehr-info-val alert-red';
    } else {
      allergyEl.className = 'ehr-info-val';
    }
    
    document.getElementById('ehr-meds').innerText = profile.medications;
    document.getElementById('ehr-history').innerText = profile.history;
    document.getElementById('ehr-family').innerText = profile.familyHistory;

    // Load EHR Name to Patient Chat Header Avatar
    document.getElementById('patient-avatar-letter').innerText = profile.avatar;

    // Reset Clinical Intake Panel UI to "Waiting"
    document.getElementById('clinical-cc').innerHTML = `<em>Pre-Consultation QA initiated. Patient is describing symptoms...</em>`;
    document.getElementById('clinical-hpi').innerHTML = `<em>Gathering conversational data in patient panel...</em>`;
    
    const empathyAlert = document.getElementById('empathy-alert-box');
    empathyAlert.style.opacity = '0.5';
    document.getElementById('empathy-alert-text').innerText = "Patient is currently speaking with the virtual assistant. Psychological insights will unlock shortly.";
    empathyAlert.querySelector('h4').innerText = "Bedside Empathy Insight (Awaiting Chat)";
    empathyAlert.style.background = 'var(--warning-bg)';
    empathyAlert.style.borderColor = 'var(--warning-border)';

    // Reset Diagnostic Checklist Panel UI to loading placeholder
    document.getElementById('ddx-list-common').innerHTML = `
      <div class="loading-placeholder">
        <div class="pulse-circle">⌛</div>
        <div class="placeholder-text">Evaluating patient responses. The differential checklist will populate once critical details are disclosed.</div>
      </div>
    `;
    document.getElementById('ddx-list-critical').innerHTML = '';
    document.getElementById('ddx-list-rare').innerHTML = '';

    // Reset Patient Explanation Toolkit
    document.getElementById('patient-explanation-body').innerHTML = `<em>Pre-Consultation QA ongoing. The patient-friendly explanation card will generate to address their specific medical anxiety once completed.</em>`;

    // Populate Initial AI Welcome message
    this.addChatMessage('ai', profile.defaultWelcome);

    // Populate Preset Response quick buttons
    this.populatePresetReplies();

    // Recheck Connection dynamically to adapt
    this.checkLMStudioConnection();
  },

  // 5. Populate Quick Reply Suggestion Buttons (Strictly Sequential Flow)
  populatePresetReplies: function() {
    const repliesContainer = document.getElementById('quick-replies-panel');
    repliesContainer.innerHTML = '';
    
    const profile = this.scenarios[this.activeScenario];
    const presets = profile.presetResponses;

    if (this.intakeComplete) {
      repliesContainer.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted); font-weight:500;">✓ Pre-consultation complete. Handoff active.</span>`;
      return;
    }

    // Present only ONE preset corresponding to the current step (Sequential dialogue tree)
    if (this.intakeStepCount < presets.length) {
      const preset = presets[this.intakeStepCount];
      const button = document.createElement('button');
      button.className = 'quick-reply-btn';
      button.innerText = preset.label;
      button.onclick = () => {
        this.sendUserMessage(preset.text);
      };
      repliesContainer.appendChild(button);
    } else {
      repliesContainer.innerHTML = `<span style="font-size:0.78rem; color:var(--primary); font-weight:600;">⌛ Concluding Pre-Consultation summary...</span>`;
    }
  },

  // 6. Handle custom manual typing input
  handleUserMessage: function() {
    const inputField = document.getElementById('chat-input-field');
    const text = inputField.value.trim();
    if (text) {
      this.sendUserMessage(text);
      inputField.value = '';
    }
  },

  // 7. Send User Message and trigger AI response (LM Studio or local fallback)
  sendUserMessage: function(text) {
    this.addChatMessage('user', text);
    this.intakeStepCount++;
    
    // Hide quick replies momentarily during response generation
    document.getElementById('quick-replies-panel').innerHTML = '';

    // Show AI typing indicator
    const typingIndicator = document.getElementById('chat-typing-indicator');
    typingIndicator.style.display = 'flex';
    
    this.scrollToBottom();

    // Trigger AI response after a minor delay for realism
    setTimeout(async () => {
      const promptResponse = await this.generateAIResponse(text);
      typingIndicator.style.display = 'none';
      
      // Dynamic completion check
      if (this.intakeComplete) {
        this.finalizeOnboardingSummary();
      } else {
        const profile = this.scenarios[this.activeScenario];
        const presets = profile.presetResponses;
        // Safety cap: If step count reaches the preset length, automatically finalize in simulation
        if (this.intakeStepCount >= presets.length) {
          this.finalizeOnboardingSummary();
        } else {
          this.populatePresetReplies();
        }
      }
    }, 1000);
  },

  // 8. Add message to chat log UI
  addChatMessage: function(role, content, reassurance = '') {
    const chatHistory = document.getElementById('chat-history');
    if (!chatHistory) return;
    
    const messageBubble = document.createElement('div');
    messageBubble.className = `message-bubble ${role}`;
    
    let innerContent = content;
    if (reassurance) {
      innerContent += `
        <div class="reassurance-block">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <span><em>AI Reassurance: ${reassurance}</em></span>
        </div>
      `;
    }
    
    messageBubble.innerHTML = innerContent;
    chatHistory.appendChild(messageBubble);
    this.chatHistory.push({ role: role, content: content });
    
    this.scrollToBottom();
  },

  // Scroll chat history to current bottom
  scrollToBottom: function() {
    const chatHistory = document.getElementById('chat-history');
    if (chatHistory) {
      chatHistory.scrollTop = chatHistory.scrollHeight;
    }
  },

  // Helper to compile the cumulative patient messages for NLP parsing
  getUserTranscript: function() {
    return this.chatHistory
      .filter(msg => msg.role === 'user')
      .map(msg => msg.content)
      .join(' ');
  },

  // Linguistic NLP Extractor - Client-side regex parser that extracts parameters in real-time
  runLinguisticExtraction: function(transcriptText) {
    const text = transcriptText.toLowerCase();
    
    // Helper function to check for full words strictly
    const containsFullWord = (srcText, wordList) => {
      return wordList.some(word => {
        const escaped = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp('\\b' + escaped + '\\b', 'i');
        return regex.test(srcText);
      });
    };

    // 1. Onset & Duration
    const onsetKeywords = ['hour', 'hours', 'day', 'days', 'week', 'weeks', 'month', 'months', 'since', 'yesterday', 'last night', 'started', 'ago', 'onset', 'sudden', 'gradual', 'duration', 'minutes', 'min'];
    const hasOnset = containsFullWord(text, onsetKeywords) || /\b\d+\s*(hr|min|day|wk|mo|yr|hour|minute|hours|minutes)\b/i.test(text);

    // 2. Location & Character
    const locKeywords = ['chest', 'arm', 'shoulder', 'back', 'abdomen', 'belly', 'navel', 'stomach', 'head', 'temple', 'eye', 'sharp', 'dull', 'throbbing', 'stabbing', 'burning', 'ache', 'pain', 'pressure', 'tight', 'crushing', 'aura', 'auras', 'zigzag', 'flashing', 'side', 'left', 'right'];
    const hasLocation = containsFullWord(text, locKeywords);

    // 3. Severity (Must be a specific pain descriptor or fraction score, not simple durations like "2 hours")
    const severityKeywords = ['scale', 'severity', 'severe', 'moderate', 'mild', 'intense', 'hurts', 'painful', 'unbearable', 'worse', 'terrible', 'bad', 'level', 'rate', 'rating'];
    const hasSeverity = containsFullWord(text, severityKeywords) || 
                        /\b([1-9]|10)\s*(out\s*of\s*10|\/\s*10)\b/i.test(text) || 
                        /\brate\s+it\s+a\s+([1-9]|10)\b/i.test(text);

    // 4. Triggers & Alleviating (Specific clinical aggravating actions or environmental factors)
    const triggerKeywords = ['breathe', 'breathing', 'cough', 'coughing', 'walk', 'walking', 'step', 'movement', 'move', 'exertion', 'lying', 'dark', 'silent', 'compress'];
    const hasTriggers = containsFullWord(text, triggerKeywords);

    // 5. Anxieties & Worries (Specific emotional anxieties and clinical concerns)
    const anxietyKeywords = ['scared', 'afraid', 'attack', 'stroke', 'cancer', 'surgery', 'hospitalized', 'hospital', 'operation', 'operating', 'dad', 'father', 'mother', 'uncle', 'worried', 'worries', 'terrified', 'panic', 'anxious', 'die', 'dying', 'brain bleed', 'ischemic', 'clot', 'family history'];
    const hasAnxieties = containsFullWord(text, anxietyKeywords);

    const extractionState = {
      onset: hasOnset,
      location: hasLocation,
      severity: hasSeverity,
      triggers: hasTriggers,
      anxieties: hasAnxieties
    };

    // Update UI progress tracker pills
    this.updateProgressPills(extractionState);

    // Dynamic pre-consultation completion check (if all 5 parameters are checked, finalize!)
    const capturedCount = Object.values(extractionState).filter(val => val === true).length;
    if (capturedCount >= 5) {
      return true;
    }
    return false;
  },

  // 9. Generate Response from LM Studio or Local clinical engine fallback
  generateAIResponse: async function(userMessage) {
    // 1. Process Patient's HPI parameter extraction immediately
    const cumulativeTranscript = this.getUserTranscript();
    const isCompleted = this.runLinguisticExtraction(cumulativeTranscript);
    
    if (isCompleted && !this.intakeComplete) {
      this.intakeComplete = true;
    }

    // Dynamic Connection: Always attempt to query local LM Studio. If successful, automatically toggle connection state online!
    try {
      let responseText = await this.queryLMStudioChat(userMessage);
      if (!this.isLmStudioConnected) {
        this.isLmStudioConnected = true;
        this.updateAIStatusBadge(true);
      }
      this.addChatMessage('ai', responseText);
      return;
    } catch (err) {
      console.warn("LM Studio connection failed or offline, executing smart simulation fallback.", err);
      if (this.isLmStudioConnected) {
        this.isLmStudioConnected = false;
        this.updateAIStatusBadge(false);
      }
    }
    
    // OFFLINE MOCK SIMULATION ENGINE (High-fidelity dialog responses matching the progress tracker)
    const profile = this.scenarios[this.activeScenario];
    let responseText = "";
    let reassuranceText = "";

    if (this.activeScenario === 'sarah') {
      if (this.intakeStepCount === 1) {
        responseText = "I have carefully documented that you began experiencing a sudden, sharp chest pain about two hours ago at rest. To help Dr. Patel prepare, could you tell me exactly where in your chest you feel it, and if it travels or radiates to your left arm, shoulder, jaw, or back?";
      } else if (this.intakeStepCount === 2) {
        responseText = "Thank you for that crucial detail. I've noted the substernal location with radiation to your left shoulder. On a pain scale of 1 to 10, with 10 being the most severe pain you've felt, how would you rate this discomfort right now? And does it feel like a pressure, squeezing, or a sharp stab?";
      } else if (this.intakeStepCount === 3) {
        responseText = "I completely understand, Sarah, and thank you for sharing that. Experiencing sharp chest pressure is deeply frightening, and given your father's history with a heart attack at 52, it is entirely natural to feel terrified. Please rest assured we are prioritizing your safety. I have highlighted your family history and this acute fear at the very top of your chart. Dr. Patel will prioritize reviewing this, and we will get a rapid ECG screening set up immediately to give you complete peace of mind. To complete your clinical picture, does anything make the pain feel worse, like breathing deeply, or does anything seem to relieve it?";
        reassuranceText = "Paternal cardiac history noted. Immediate cardiac ECG screening flagged for Dr. Patel to rule out ACS and alleviate family history anxiety.";
      } else {
        responseText = "That is extremely valuable clinical information, Sarah. I have documented that deep inhalation and coughing aggravate the sharp pain, while sitting forward offers some relief. I have successfully compiled all of these vital parameters—including your active asthma and GERD history—and securely transmitted your structured report to Dr. Patel's console. She is fully briefed, and a nurse will be in to perform your ECG right away. Please rest comfortably.";
        this.intakeComplete = true;
      }
    } else if (this.activeScenario === 'marcus') {
      if (this.intakeStepCount === 1) {
        responseText = "I have documented that you experienced a gradual onset of dull, periumbilical pain starting last night. To help me narrow this down for Dr. Patel, where exactly is the pain located right now? Has it shifted to any other part of your abdomen?";
      } else if (this.intakeStepCount === 2) {
        responseText = "Thank you for that crucial localization. Documenting that the visceral periumbilical ache has migrated to a localized, sharp pain in the right lower quadrant. On a scale of 1 to 10, how severe would you rate this pain right now? And have you felt any fever, nausea, or vomiting?";
      } else if (this.intakeStepCount === 3) {
        responseText = "I completely understand, Marcus, and your anxiety about emergency surgery or being hospitalized is incredibly common and highly valid. I have flagged your fear of surgery and this severe pain at the very top of your chart. Dr. Patel is exceptionally reassuring and will walk through all diagnostic results with you. If surgical intervention is indicated for appendicitis, modern laparoscopic techniques are extremely safe, routine, and utilize tiny keyhole incisions with very fast recovery times. To complete your clinical details, does anything make the pain worse, like walking, or does lying still help?";
        reassuranceText = "Surgical phobia captured. Prompted clinical bedside team to detail laparoscopic procedures and anesthetic safety protocols.";
      } else {
        responseText = "Thank you for confirming that, Marcus. Documenting that active movement and coughing severely aggravate the pain, which strongly indicates potential localized peritoneal irritation, and that keeping static offers minor relief. I have compiled all these vital parameters—including your active hypertension history and Lisinopril medication—into a structured report. This has been securely transmitted to Dr. Patel's console, and she is preparing to evaluate you immediately. Please remain static and rest comfortably.";
        this.intakeComplete = true;
      }
    } else if (this.activeScenario === 'elena') {
      if (this.intakeStepCount === 1) {
        responseText = "I have documented that you experienced visual disturbances for about 20 minutes, followed by the onset of a headache five hours ago. Where exactly is this headache located, and how would you describe the character of the pain?";
      } else if (this.intakeStepCount === 2) {
        responseText = "Thank you, Elena. Documenting a severe left frontotemporal and retro-orbital throbbing pain. Since you mentioned flashing zigzag lights followed by severe pain, this strongly resembles a 'migraine aura'. To help prepare Dr. Patel, on a scale of 1 to 10, how severe is this pain? And do you have any nausea or sensitivity to bright lights or loud noises?";
      } else if (this.intakeStepCount === 3) {
        responseText = "I completely understand, Elena, and it is entirely rational to feel terrified under these circumstances. While flashing zigzag lights are classic symptoms of a benign migraine aura, we take your contraceptive medication and family history of early stroke very seriously. I have flagged your specific stroke anxieties and vascular risk factors at the absolute top of your report. Dr. Patel will conduct a thorough neurological evaluation immediately to ensure your safety and provide complete reassurance. Are you experiencing any neck stiffness, numbness, or difficulty speaking?";
        reassuranceText = "Aura visual disturbances captured. Oral contraceptive stroke-risk audit flagged for Dr. Patel's bedside consultation.";
      } else {
        responseText = "Thank you for confirming the absence of neck stiffness, numbness, or aphasia, and that sensory deprivation offers minor relief. I have successfully compiled all of these critical parameters—including your combined oral contraceptive use and maternal migraine history—into a structured clinical report. This is now active on Dr. Patel's console, and she will be in shortly with targeted clinical treatments to help relieve your pain as quickly and safely as possible. Please rest in the dark in the meantime.";
        this.intakeComplete = true;
      }
    }

    this.addChatMessage('ai', responseText, reassuranceText);
    
    // Scan offline dialogue to check off progress checklist
    const simTranscript = this.getUserTranscript();
    this.runLinguisticExtraction(simTranscript);
  },

  // 10. Call LM Studio API for dynamic chat completion (Stable plain-text medical conversation)
  queryLMStudioChat: async function(userMessage) {
    const profile = this.scenarios[this.activeScenario];
    
    // Construct rich medical pre-consultation prompt context
    const systemPrompt = `You are "AI Pre-Consultation Assistant", an empathetic, highly professional virtual clinical pre-consultation medical assistant. 
You are interviewing a patient named ${profile.name} (${profile.gender}, age ${profile.age}) who has loaded their Mock EHR file. 
Medical History: ${profile.history}
Family History: ${profile.familyHistory}
Allergies: ${profile.allergies}
Active Meds: ${profile.medications}

YOUR GOAL:
1. Converse naturally in warm, validating, professional clinical English.
2. **STRICT BREVITY LIMIT**: Keep your entire response extremely brief and punchy, optimized for a sleek smartphone chat bubble. **Maximum 2 to 3 short sentences, under 65 words total.**
3. Empathize deeply with any fear or anxiety the patient discloses (like their father's heart attack). Validate their feelings warmly, and reassure them that you have flagged this concern prominently for Dr. Patel to review.
4. **ONE QUESTION FOCUS**: Ask **ONLY ONE** clear, logical next question to gather a missing detail (such as where the pain is, how severe it is on a 1-10 scale, or what triggers it). Do not overwhelm the patient with multiple questions.
5. Always refer to Dr. Patel for diagnosis. Speak in pure natural text. Do not output JSON, hashtags, or tags.`;

    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    this.chatHistory.forEach(msg => {
      messages.push({
        role: msg.role === 'ai' ? 'assistant' : 'user',
        content: msg.content
      });
    });

    messages.push({ role: 'user', content: userMessage });

    const response = await fetch(this.lmStudioUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages,
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    if (!response.ok) throw new Error("LM Studio returned status " + response.status);
    const data = await response.json();
    return data.choices[0].message.content.trim();
  },

  // 11. Finalize Intake Process (AI-Driven Automatic Handoff)
  finalizeOnboardingSummary: async function() {
    this.intakeComplete = true;
    this.populatePresetReplies();

    // Show loading spinner in Doctor Dashboard HPI fields
    document.getElementById('ai-status-tag').innerHTML = `
      <span class="status-dot" style="background-color: var(--accent-teal);"></span> Processing Clinical Summary...
    `;
    
    document.getElementById('clinical-cc').innerHTML = `<span style="color:var(--primary); font-weight:500;">Structuring patient notes...</span>`;
    document.getElementById('clinical-hpi').innerHTML = `
      <div style="display:flex; align-items:center; gap:0.5rem; color:var(--text-secondary); font-size:0.8rem;">
        <span class="typing-dot" style="background:var(--primary);"></span>
        <span class="typing-dot" style="background:var(--primary); animation-delay:0.2s;"></span>
        <span class="typing-dot" style="background:var(--primary); animation-delay:0.4s;"></span>
        Synthesizing HPI (OLDCARTS parameters)...
      </div>
    `;

    // Trigger UI updates
    if (this.isLmStudioConnected) {
      try {
        await this.generateAIStructuredSummary();
        this.addFinalPatientReassuranceCard();
        return;
      } catch (err) {
        console.error("LM Studio HPI generation failed, falling back to instant structured templates", err);
      }
    }

    // Dynamic Fallback delay to simulate computational AI analysis
    setTimeout(() => {
      this.loadFallbackClinicalSummary();
      this.addFinalPatientReassuranceCard();
      this.updateAIStatusBadge(false);
    }, 1500);
  },

  // 12. Use LM Studio to parse conversational logs and build a clinical dashboard representation
  generateAIStructuredSummary: async function() {
    const profile = this.scenarios[this.activeScenario];
    
    let transcript = "";
    this.chatHistory.forEach(msg => {
      transcript += `${msg.role === 'ai' ? 'Assistant' : 'Patient'}: ${msg.content}\n`;
    });

    const structPrompt = `You are a specialized clinical transcription AI that structures patient pre-consultation chat logs into standardized Electronic Health Record (EHR) text.
We are analyzing a dialogue with patient ${profile.name}.
Patient's EHR Profile: History: ${profile.history}, Family History: ${profile.familyHistory}, Allergies: ${profile.allergies}.

Analyze this conversation transcript:
"""
${transcript}
"""

You MUST return a JSON object with EXACTLY the following keys, formatted properly in medical-grade English. No other text or markdown.
{
  "cc": "Chief complaint in short medical terms",
  "hpiHtml": "An HTML formatted list (using <ul> and <li> tags with <strong> labels) covering the patient symptoms according to the OLDCARTS parameters (Onset, Location, Duration, Character, Aggravating/Alleviating, Radiation, Severity)",
  "empathyTitle": "Short Title describing the patient's primary psychological concern (e.g. Heart Attack Panic, Surgical Avoidance)",
  "empathyInsight": "A professional paragraph explaining what the patient is scared of, why they are scared (e.g. family history, contraceptive use), and how the doctor can address it empathetically during consultation.",
  "patientFriendlyExplanation": "A comforting, warm, patient-friendly paragraph written in simple terms. Explain the symptoms, why the doctor is running specific rule-out tests to keep them safe, and reassure them that common causes like GERD/muscle pain are highly treatable.",
  "differentials": [
    {
      "name": "Diagnosis Name",
      "category": "common" or "critical" or "rare",
      "badgeText": "Common" or "Critical / Don't Miss" or "Rare / Easily Missed",
      "why": "Medical justification linking patient symptoms and EHR to this diagnosis",
      "tests": ["Recommended Test 1", "Recommended Test 2"],
      "checklist": ["Bedside action rule-out step 1", "Bedside action rule-out step 2"]
    }
  ]
}`;

    const response = await fetch(this.lmStudioUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: "You are a clinical database JSON parser. You only output valid parseable JSON. Do not include markdown code block syntax like ```json." },
          { role: 'user', content: structPrompt }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
        max_tokens: 3000
      })
    });

    if (!response.ok) throw new Error("LM Studio structural API failed");
    const data = await response.json();
    const clinicalData = JSON.parse(data.choices[0].message.content.trim());

    // Update Doctor Dashboard UI with AI Generated values
    document.getElementById('clinical-cc').innerText = clinicalData.cc;
    document.getElementById('clinical-hpi').innerHTML = clinicalData.hpiHtml;

    // Empathy Alert Card
    const empathyAlert = document.getElementById('empathy-alert-box');
    empathyAlert.style.opacity = '1';
    empathyAlert.style.background = 'var(--warning-bg)';
    empathyAlert.style.borderColor = 'var(--warning-border)';
    empathyAlert.querySelector('h4').innerText = `Bedside Empathy Alert: ${clinicalData.empathyTitle}`;
    document.getElementById('empathy-alert-text').innerText = clinicalData.empathyInsight;

    // Load Patient friendly explanation
    document.getElementById('patient-explanation-body').innerHTML = clinicalData.patientFriendlyExplanation;

    // Render Diagnostic lists
    this.renderDifferentialList(clinicalData.differentials);
    this.updateAIStatusBadge(true);
  },

  // 13. Fallback loader to fill clinical dashboards with perfect data if LM Studio is offline
  loadFallbackClinicalSummary: function() {
    const profile = this.scenarios[this.activeScenario];
    const fallback = profile.fallbackSummary;

    document.getElementById('clinical-cc').innerText = fallback.cc;
    document.getElementById('clinical-hpi').innerHTML = fallback.hpi;

    // Update Empathy Card
    const empathyAlert = document.getElementById('empathy-alert-box');
    empathyAlert.style.opacity = '1';
    empathyAlert.style.background = 'var(--warning-bg)';
    empathyAlert.style.borderColor = 'var(--warning-border)';
    empathyAlert.querySelector('h4').innerText = `Bedside Empathy Alert: ${fallback.empathyTitle}`;
    document.getElementById('empathy-alert-text').innerText = fallback.empathyText;

    // Update Patient explanation toolkit
    document.getElementById('patient-explanation-body').innerHTML = fallback.patientFriendly;

    // Render Diagnostic checklists
    this.renderDifferentialList(fallback.differentials);
  },

  // 14. Render the expanded collapsible list of Differential Checklists
  renderDifferentialList: function(differentials) {
    const commonContainer = document.getElementById('ddx-list-common');
    const criticalContainer = document.getElementById('ddx-list-critical');
    const rareContainer = document.getElementById('ddx-list-rare');

    // Clear loading placeholders
    commonContainer.innerHTML = '';
    criticalContainer.innerHTML = '';
    rareContainer.innerHTML = '';

    differentials.forEach((ddx, index) => {
      const ddxItem = document.createElement('div');
      ddxItem.className = `ddx-item ${ddx.category}`;
      ddxItem.id = `ddx-item-${index}`;

      const testsListHtml = ddx.tests.map(test => `<li>${test}</li>`).join('');
      const checklistHtml = ddx.checklist.map((item, idx) => `
        <div class="ddx-test-item">
          <input type="checkbox" id="test-check-${index}-${idx}">
          <label for="test-check-${index}-${idx}">${item}</label>
        </div>
      `).join('');

      ddxItem.innerHTML = `
        <div class="ddx-header" onclick="app.toggleDdxAccordion(${index})">
          <div class="ddx-name-group">
            <span class="ddx-name">${ddx.name}</span>
            <span class="ddx-risk-badge ${ddx.category}">${ddx.badgeText || ddx.badge}</span>
          </div>
          <span class="ddx-chevron">▼</span>
        </div>
        <div class="ddx-details" id="ddx-details-${index}">
          <div class="ddx-detail-block">
            <strong>Clinical Justification:</strong>
            <p style="margin-top:0.2rem; color:var(--text-secondary); line-height:1.45;">${ddx.why}</p>
          </div>
          <div class="ddx-detail-block">
            <strong>Suggested Diagnostic Exams:</strong>
            <ul style="margin-top:0.2rem; padding-left:1rem; color:var(--text-secondary); line-height:1.45;">
              ${testsListHtml}
            </ul>
          </div>
          <div class="ddx-detail-block">
            <strong>Clinical Checklist to Rule Out:</strong>
            <div class="ddx-test-checklist" style="margin-top:0.3rem;">
              ${checklistHtml}
            </div>
          </div>
        </div>
      `;

      // Append to the correct category list
      if (ddx.category === 'critical') {
        criticalContainer.appendChild(ddxItem);
      } else if (ddx.category === 'rare') {
        rareContainer.appendChild(ddxItem);
      } else {
        commonContainer.appendChild(ddxItem);
      }
    });

    // Auto open the first item to showcase details immediately during evaluation
    setTimeout(() => {
      this.toggleDdxAccordion(0);
    }, 100);
  },

  // Toggle Accordion expansion for Diagnostic Checklist
  toggleDdxAccordion: function(index) {
    const item = document.getElementById(`ddx-item-${index}`);
    if (item) {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.ddx-item').forEach(el => el.classList.remove('open'));
      if (!isOpen) {
        item.classList.add('open');
      }
    }
  },

  // 15. Create the gorgeous floating confirmation card for the Patient
  addFinalPatientReassuranceCard: function() {
    const chatHistory = document.getElementById('chat-history');
    if (!chatHistory) return;
    
    if (document.getElementById('patient-onboarding-success-card')) return;

    const profile = this.scenarios[this.activeScenario];
    const card = document.createElement('div');
    card.className = 'reassurance-card';
    card.id = 'patient-onboarding-success-card';

    let fearSummary = "";
    if (this.activeScenario === 'sarah') {
      fearSummary = "family history of cardiovascular disease & cardiac rule-out priority";
    } else if (this.activeScenario === 'marcus') {
      fearSummary = "concerns regarding surgical procedures and anesthesia";
    } else if (this.activeScenario === 'elena') {
      fearSummary = "concerns about neurological stroke/migraine aura safety";
    }

    card.innerHTML = `
      <h4>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        Pre-Consultation QA Secured & Shared
      </h4>
      <p>I have compiled your symptom details and your personal health history. This is now active in Dr. Patel's console, so she will know exactly what you are experiencing before entering the room.</p>
      
      <div class="summary-list">
        <div class="summary-item">🏁 <strong>Chief Concern:</strong> Acute ${profile.primaryComplaint}</div>
        <div class="summary-item">❤️ <strong>Bedside Focus:</strong> ${fearSummary}</div>
        <div class="summary-item">📋 <strong>EHR Linked:</strong> ${profile.allergies} flagged</div>
      </div>
      
      <div style="margin-top:0.75rem; text-align:center; font-size:0.75rem; font-weight:600; color:var(--primary);">
        ✨ You are fully listened to. Dr. Patel is prepared.
      </div>
    `;

    chatHistory.appendChild(card);
    this.scrollToBottom();
  },

  // Copy Explanation card text to clipboard
  copyExplanation: function() {
    const text = document.getElementById('patient-explanation-body').innerText;
    navigator.clipboard.writeText(text).then(() => {
      this.showSuccessToast("Patient explanation card copied to clipboard!");
    }).catch(err => {
      console.error("Copy failed", err);
    });
  },

  // Show a visual floating alert toast in the app
  showSuccessToast: function(message) {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '2rem';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.background = 'var(--primary)';
    toast.style.border = '1px solid var(--accent-teal)';
    toast.style.color = 'white';
    toast.style.padding = '0.75rem 1.5rem';
    toast.style.borderRadius = '20px';
    toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
    toast.style.zIndex = '9999';
    toast.style.fontSize = '0.85rem';
    toast.style.fontWeight = '500';
    toast.style.pointerEvents = 'none';
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease, bottom 0.3s ease';

    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.bottom = '2.5rem';
    }, 50);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.bottom = '2rem';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 2500);
  }
};
