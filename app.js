// AgriCotton AI - Krishi Emergency and Flood Assistant Logic (Indian Version)

// ----------------------------------------------------
// Global State
// ----------------------------------------------------
let currentWizardStep = 1;
let selectedCrisis = null;
let selectedDetails = null;
let satelliteOnline = true;

// ----------------------------------------------------
// Databases & Mock Content
// ----------------------------------------------------

const ADVISOR_SYMPTOMS = {
  flood: [
    { value: 'submerged_seedlings', text: 'Submerged seedlings (early stage)' },
    { value: 'waterlogged_roots', text: 'Waterlogged roots / Stand death (mid-stage)' },
    { value: 'soil_siltation', text: 'Post-flood silt deposit / Soil compaction' }
  ],
  drought: [
    { value: 'seedling_wilting', text: 'Wilting seedlings / Soil surface cracking' },
    { value: 'boll_shedding', text: 'Boll shedding / Square drop due to heat stress' },
    { value: 'salinity_buildup', text: 'High salinity in emergency ground water' }
  ],
  pest: [
    { value: 'pink_bollworm', text: 'Pink Bollworm (boll boreholes, rosette flowers)' },
    { value: 'whitefly_curl', text: 'Whitefly infestation (honeydew, leaf crumple)' },
    { value: 'aphids_sucking', text: 'Sucking pests / Jassids & Aphids' }
  ],
  reseeding: [
    { value: 'germination_failure', text: 'Seed rotting / Germination failure in wet soil' },
    { value: 'soil_washout', text: 'Topsoil washaway (seeds lost post heavy rain)' },
    { value: 'poor_vigor', text: 'Stunted plant vigor in replanted fields' }
  ]
};

const DIAGNOSTIC_RECOMMENDATIONS = {
  submerged_seedlings: {
    seeds: "Flood-Tolerant certified varieties (e.g., NSC Shaktiman Sub-1)",
    pesticides: "Avoid chemical applications while seedlings are submerged.",
    germicides: "Blitox (Copper Oxychloride 50% WP) at 3g/L to prevent root damping-off.",
    action: "Drain fields immediately. Create shallow drainage ditches. Apply light urea foliar spray post-recession."
  },
  waterlogged_roots: {
    seeds: "Bollgard II (BG-II) water-logging tolerant hybrid",
    pesticides: "Confidor (Imidacloprid 17.8% SL) at 0.5 ml/L for sucking pests.",
    germicides: "Streptocycline (bacterial blight control) at 0.1g/L.",
    action: "Prune lower leaf branches. Distribute agricultural gypsum (200 kg/acre) to restore black soil permeability."
  },
  soil_siltation: {
    seeds: "Deep taproot Bt cotton hybrids (e.g., NSC Certified Shaktiman)",
    pesticides: "None required.",
    germicides: "Indofil M-45 (Mancozeb 75% WP) at 2.5g/L.",
    action: "Perform hoeing/harrowing immediately upon drying to crack silt crusts and allow soil aeration."
  },
  seedling_wilting: {
    seeds: "Drought-Resistant Bt Cotton (e.g., Mahyco DryShield-9)",
    pesticides: "Neem oil spray (1.5% EC) for pest deterrence.",
    germicides: "Trichoderma Viride bio-fungicide (2 kg/acre mixed with manure).",
    action: "Arrange alternate-furrow irrigation. Apply straw/mulch to preserve moisture."
  },
  boll_shedding: {
    seeds: "Early maturing Bollgard II hybrid",
    pesticides: "Coragen (Chlorantraniliprole 18.5% SC) at 0.4 ml/L.",
    germicides: "None.",
    action: "Foliar spray of 1% Potassium Nitrate (KNO3) and Planofix (Alpha-NAA) to reduce cotton square shedding."
  },
  salinity_buildup: {
    seeds: "Salt-tolerant certified Bt varieties",
    pesticides: "None.",
    germicides: "Pseudomonas Fluorescens liquid culture.",
    action: "Flush field with canal water. Work in farmyard manure (FYM)."
  },
  pink_bollworm: {
    seeds: "Certified Bollgard II Bt Cotton with non-Bt refuge seed packets included",
    pesticides: "Profenophos + Cypermethrin (Profex Super) at 2 ml/L or Coragen.",
    germicides: "None.",
    action: "Install pheromone traps (5 traps/acre). Manually destroy rosette flowers (dome-shaped)."
  },
  whitefly_curl: {
    seeds: "CLCuV (Cotton Leaf Curl Virus) Resistant certified seed",
    pesticides: "Pegasus (Diafenthiuron 50% WP) at 1.2g/L or Spiromesifen.",
    germicides: "Blitox to prevent black soot mold growth on honey dew.",
    action: "Clean alternate weed hosts (Congress weed / Parthenium). Install yellow sticky traps."
  },
  aphids_sucking: {
    seeds: "Hairy-leafed cultivars",
    pesticides: "Actara (Thiamethoxam 25% WG) at 0.2g/L.",
    germicides: "None.",
    action: "Encourage natural predators (ladybugs). Avoid excessive urea application."
  },
  germination_failure: {
    seeds: "High-germination certified seed lots",
    pesticides: "None.",
    germicides: "Seed treatment with Carboxin + Thiram (Vitavax) at 2.5g/kg seed.",
    action: "Sow at shallow depth (1.5 inches). Re-sow only when soil temp is above 18°C."
  },
  soil_washout: {
    seeds: "NSC certified fuzzy seed varieties",
    pesticides: "None.",
    germicides: "Carbendazim (Bavistin 50% WP) seed treatment.",
    action: "Adopt contour sowing. Lay bunds or vegetative barriers."
  },
  poor_vigor: {
    seeds: "Seed coated polymer varieties",
    pesticides: "Detergent soap sprays (1%).",
    germicides: "Humic acid foliar spray (0.2%).",
    action: "Apply starter DAP fertilizer dose. Aerate root zones."
  }
};

const SHELTERS_DATABASE = [
  {
    id: 1,
    name: "KVK Adilabad Agricultural Center & Seed Center",
    distance: "3.5 km",
    capacity: "Open",
    hasVet: true,
    hasSeedStorage: true,
    coordinates: { top: "35%", left: "42%" },
    phone: "+91 8732-220199",
    amenities: ["Livestock shelter", "Cold seed vault", "Clean water supply", "Vet clinic"]
  },
  {
    id: 2,
    name: "Saurashtra APMC Cotton Yard & Camp",
    distance: "6.2 km",
    capacity: "Near Capacity",
    hasVet: false,
    hasSeedStorage: false,
    coordinates: { top: "68%", left: "22%" },
    phone: "+91 281-2481023",
    amenities: ["Bedding", "Emergency Food kitchen", "First aid", "Power generator"]
  },
  {
    id: 3,
    name: "Vidarbha Krishi Center & Fodder Depot",
    distance: "8.9 km",
    capacity: "Open",
    hasVet: true,
    hasSeedStorage: true,
    coordinates: { top: "22%", left: "75%" },
    phone: "+91 712-2561424",
    amenities: ["Veterinary medical station", "Seed bank backup", "Feed grain reserves"]
  },
  {
    id: 4,
    name: "Malwa KVK Extension Staging Center",
    distance: "11.5 km",
    capacity: "Full",
    hasVet: true,
    hasSeedStorage: false,
    coordinates: { top: "82%", left: "61%" },
    phone: "+91 164-2212090",
    amenities: ["Sandbag distribution", "Fodder reserve", "Emergency vehicles"]
  }
];

const SHELTERS_DIRECTIONS = {
  1: {
    safety: "alert",
    badgeText: "Alert: Muddy Sector",
    steps: [
      "Head North-West on Cotton Farm Lane (Dry, Safe).",
      "Turn right onto KVK Access Road - Warning: Silt & mud accumulation of 5cm. Travel slowly.",
      "Continue 1.2 km to Krishi Extension gates (Safe refuge entrance)."
    ]
  },
  2: {
    safety: "alert",
    badgeText: "Alert: Detour Required",
    steps: [
      "Head East on Panchayat Crossing (Safe).",
      "Avoid Low-Basin Dip (Flooded, water level 45cm, blocked for passenger vehicles).",
      "Detour through APMC East Bridge (Safe condition)."
    ]
  },
  3: {
    safety: "safe",
    badgeText: "Fully Safe Route",
    steps: [
      "Head North on State Highway 44 Bypass (Excellent condition).",
      "No waterlogging or pest checkposts reported on this corridor."
    ]
  },
  4: {
    safety: "blocked",
    badgeText: "Route Blocked",
    steps: [
      "WARNING: APMC access road is currently closed due to river breach.",
      "Do not attempt travel on South-Acre Lane."
    ]
  }
};

const SEED_CERTIFICATION_DB = {
  "NSC-9842": {
    status: "valid",
    title: "NSC Certified - Genuine Seed",
    variety: "Bollgard II Transgenic Bt Cotton (BG-II)",
    purity: "99.2%",
    germinationRate: "92%",
    origin: "National Seeds Corporation, Lot #77-B",
    notes: "Perfectly suited for drylands. Fully certified counterfeit-free."
  },
  "NSC-1033": {
    status: "valid",
    title: "NSC Certified - Genuine Seed",
    variety: "NSC Shaktiman Sub-1 Flood-Tolerant Hybrid",
    purity: "98.8%",
    germinationRate: "90%",
    origin: "National Seeds Corporation Research Center, Lot #109-F",
    notes: "Premium water-logging survival rate. Certified seed verified."
  },
  "NSC-7521": {
    status: "warning",
    title: "NSC Certified - Expired Batch Alert",
    variety: "Mahyco DryShield-9 Drought-Resistant Cotton",
    purity: "96.5%",
    germinationRate: "72% (Degraded)",
    origin: "Mahyco Seeds Co., Lot #41A (2024)",
    notes: "WARNING: Seed batch was packaged over 18 months ago. Vigor level is degraded. Re-germination test recommended before planting."
  },
  "NSC-FAKE": {
    status: "invalid",
    title: "COUNTERFEIT ALERT - INVALID CODE",
    variety: "Unknown",
    purity: "N/A",
    germinationRate: "Unknown",
    origin: "Unverified Local Vendor / Black Market Source",
    notes: "CAUTION: This seed batch code is unregistered or flagged as counterfeit. Planting unverified seeds risks crop failure, pest susceptibility, and legal penalties."
  }
};

const CROWDSOURCED_INCIDENTS = [
  {
    id: 101,
    type: "Pest Outbreak",
    typeClass: "pest",
    zone: "Vidarbha, Maharashtra",
    desc: "Pink Bollworm infestation spotted on the borders of Sector 2. Highly recommend BT certification check.",
    time: "12 mins ago",
    confirmations: 3
  },
  {
    id: 102,
    type: "Flood Blockage",
    typeClass: "flood",
    zone: "Warangal, Telangana",
    desc: "South-Acre Lane completely submerged under 30cm water. Impassable for tractors.",
    time: "25 mins ago",
    confirmations: 8
  },
  {
    id: 103,
    type: "Counterfeit Seed Alert",
    typeClass: "seed",
    zone: "Saurashtra, Gujarat",
    desc: "Local distributor selling suspected duplicate Bt-II packets without proper NSC seals.",
    time: "2 hours ago",
    confirmations: 1
  }
];

// ----------------------------------------------------
// UI Logic & Event Handlers
// ----------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  // Navigation setup
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      navItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
    });
  });

  // Populate shelter directory
  renderShelters(SHELTERS_DATABASE);
  renderMapPins(SHELTERS_DATABASE);

  // Run initial calculator estimate
  const eventMock = { preventDefault: () => {} };
  calculateSupplies(eventMock);

  // Render initial community incidents
  renderIncidents();

  // Setup periodic alert updates to keep UI dynamic
  setInterval(simulateLiveAlertUpdate, 15000);
});

// ----------------------------------------------------
// Smart Farm Advisor Wizard
// ----------------------------------------------------

function selectCrisis(cardElement) {
  // Clear previous selections
  document.querySelectorAll(".option-card").forEach(c => c.classList.remove("selected"));
  
  // Select this card
  cardElement.classList.add("selected");
  selectedCrisis = cardElement.getAttribute("data-crisis");
  
  // Update Details dropdown list
  const detailsSelect = document.getElementById("advisor-details");
  detailsSelect.innerHTML = "";
  
  if (ADVISOR_SYMPTOMS[selectedCrisis]) {
    ADVISOR_SYMPTOMS[selectedCrisis].forEach(item => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.text;
      detailsSelect.appendChild(option);
    });
  }
}

function updateWizardDots() {
  document.querySelectorAll(".wizard-step").forEach((dot, idx) => {
    const stepNum = idx + 1;
    dot.className = "wizard-step";
    if (stepNum === currentWizardStep) {
      dot.classList.add("active");
    } else if (stepNum < currentWizardStep) {
      dot.classList.add("completed");
    }
  });
}

function nextWizardStep() {
  if (currentWizardStep === 1 && !selectedCrisis) {
    alert("Please select a primary farm challenge to proceed.");
    return;
  }

  if (currentWizardStep < 3) {
    document.getElementById(`step-panel-${currentWizardStep}`).classList.remove("active");
    currentWizardStep++;
    document.getElementById(`step-panel-${currentWizardStep}`).classList.add("active");
    
    // Update button text
    if (currentWizardStep === 3) {
      document.getElementById("btn-wizard-next").textContent = "Generate Report";
    }
    
    document.getElementById("btn-wizard-prev").removeAttribute("disabled");
    updateWizardDots();
  } else if (currentWizardStep === 3) {
    // Generate Recommendation
    generateAdvisorReport();
  }
}

function prevWizardStep() {
  if (currentWizardStep > 1) {
    document.getElementById(`step-panel-${currentWizardStep}`).classList.remove("active");
    currentWizardStep--;
    document.getElementById(`step-panel-${currentWizardStep}`).classList.add("active");
    
    document.getElementById("btn-wizard-next").textContent = "Next";
    
    if (currentWizardStep === 1) {
      document.getElementById("btn-wizard-prev").setAttribute("disabled", "true");
    }
    
    updateWizardDots();
  }
}

function generateAdvisorReport() {
  const detailsSelect = document.getElementById("advisor-details");
  const selectedSymptom = detailsSelect.value;
  const observations = document.getElementById("advisor-notes").value;
  
  const advice = DIAGNOSTIC_RECOMMENDATIONS[selectedSymptom];
  
  if (advice) {
    document.getElementById("result-seeds").textContent = advice.seeds;
    document.getElementById("result-pesticides").textContent = advice.pesticides;
    document.getElementById("result-germicides").textContent = advice.germicides;
    document.getElementById("result-action").textContent = advice.action;
    
    // Add additional remarks if observation field has data
    const descText = `Diagnostic Profile: ${detailsSelect.options[detailsSelect.selectedIndex].text}. ` + 
      (observations ? `Farmer Notes: "${observations}".` : "No special notes recorded.");
    document.getElementById("result-description").textContent = descText;
    
    const resultsBox = document.getElementById("diagnostic-results-box");
    resultsBox.style.display = "block";
    resultsBox.scrollIntoView({ behavior: 'smooth' });
    
    // Set custom badge status
    const badge = document.getElementById("result-badge-tier");
    if (selectedCrisis === 'flood' || selectedCrisis === 'pest') {
      badge.textContent = "CRITICAL EMERGENCY PROTOCOL";
      badge.style.backgroundColor = "var(--danger-glow)";
      badge.style.color = "var(--danger)";
    } else {
      badge.textContent = "AI PREVENTIVE RECOMMENDATION";
      badge.style.backgroundColor = "var(--primary-glow)";
      badge.style.color = "var(--primary)";
    }
  }
}

// ----------------------------------------------------
// Interactive Shelter Map & Directory
// ----------------------------------------------------

function renderShelters(shelters) {
  const directory = document.getElementById("shelters-directory");
  directory.innerHTML = "";
  
  if (shelters.length === 0) {
    directory.innerHTML = `<div style="text-align:center; padding: 1.5rem; color: var(--text-muted)">No matching shelters found.</div>`;
    return;
  }
  
  shelters.forEach(shelter => {
    const item = document.createElement("div");
    item.className = "shelter-item";
    item.id = `shelter-item-${shelter.id}`;
    item.onclick = () => selectShelter(shelter.id);
    
    const isOpen = shelter.capacity !== "Full";
    const statusClass = isOpen ? "open" : "full";
    
    item.innerHTML = `
      <div class="shelter-info">
        <h4>${shelter.name}</h4>
        <p>🚗 ${shelter.distance} • Hotline: ${shelter.phone}</p>
        <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">
          Amenities: ${shelter.amenities.join(", ")}
        </p>
      </div>
      <span class="shelter-status-badge ${statusClass}">${shelter.capacity}</span>
    `;
    directory.appendChild(item);
  });
}

function renderMapPins(shelters) {
  const mapCanvas = document.getElementById("map-canvas");
  
  // Remove existing pins except the user pin
  const existingPins = mapCanvas.querySelectorAll(".map-pin.shelter-loc");
  existingPins.forEach(pin => pin.remove());
  
  shelters.forEach(shelter => {
    const pin = document.createElement("div");
    pin.className = "map-pin shelter-loc";
    pin.id = `map-pin-${shelter.id}`;
    pin.style.top = shelter.coordinates.top;
    pin.style.left = shelter.coordinates.left;
    pin.title = shelter.name;
    pin.onclick = (e) => {
      e.stopPropagation();
      selectShelter(shelter.id);
    };
    
    pin.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5" fill="#fff"/>
      </svg>
    `;
    mapCanvas.appendChild(pin);
  });
}

function selectShelter(id) {
  // Reset selected styles
  document.querySelectorAll(".shelter-item").forEach(item => item.classList.remove("selected"));
  document.querySelectorAll(".map-pin.shelter-loc svg").forEach(svg => {
    svg.style.transform = "scale(1)";
    svg.style.filter = "none";
  });
  
  const selectedItem = document.getElementById(`shelter-item-${id}`);
  if (selectedItem) {
    selectedItem.classList.add("selected");
    selectedItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  
  const selectedPin = document.getElementById(`map-pin-${id}`);
  if (selectedPin) {
    const svg = selectedPin.querySelector("svg");
    svg.style.transform = "scale(1.3)";
    svg.style.filter = "drop-shadow(0 0 10px var(--primary))";
  }

  // Populate evacuation directions
  const directionsBox = document.getElementById("evacuation-directions-box");
  const directionsList = document.getElementById("directions-steps-list");
  const safetyBadge = document.getElementById("route-safety");
  
  const route = SHELTERS_DIRECTIONS[id];
  if (route && directionsBox && directionsList && safetyBadge) {
    directionsBox.style.display = "block";
    directionsList.innerHTML = "";
    
    // Set safety badge class & text
    safetyBadge.className = `route-safety-badge ${route.safety}`;
    safetyBadge.textContent = route.badgeText;
    
    // Populate steps
    route.steps.forEach(step => {
      const li = document.createElement("li");
      li.className = "directions-step";
      if (step.includes("Warning") || step.includes("Avoid")) {
        li.classList.add("warning-step");
      } else if (step.includes("WARNING") || step.includes("closed") || step.includes("not attempt")) {
        li.classList.add("danger-step");
      }
      li.textContent = step;
      directionsList.appendChild(li);
    });
  }
}

function filterShelters(filterType) {
  // Update chip styles
  document.querySelectorAll(".filter-chip").forEach(chip => {
    if (chip.getAttribute("data-filter") === filterType) {
      chip.classList.add("active");
    } else {
      chip.classList.remove("active");
    }
  });
  
  let filtered = [];
  if (filterType === "all") {
    filtered = SHELTERS_DATABASE;
  } else if (filterType === "space") {
    filtered = SHELTERS_DATABASE.filter(s => s.capacity !== "Full");
  } else if (filterType === "vet") {
    filtered = SHELTERS_DATABASE.filter(s => s.hasVet);
  } else if (filterType === "supplies") {
    filtered = SHELTERS_DATABASE.filter(s => s.hasSeedStorage);
  }
  
  renderShelters(filtered);
  renderMapPins(filtered);
}

// ----------------------------------------------------
// NSC Seed Checker
// ----------------------------------------------------

function verifySeedCode() {
  const inputVal = document.getElementById("seed-code-input").value.trim().toUpperCase();
  const resultBox = document.getElementById("verifier-result-box");
  const titleEl = document.getElementById("verifier-title");
  const descEl = document.getElementById("verifier-desc");
  const metaEl = document.getElementById("verifier-meta");
  
  if (!inputVal) {
    alert("Please enter a verification batch seal code.");
    return;
  }
  
  // Show result box
  resultBox.style.display = "block";
  
  // Check against DB or default to invalid
  let result = SEED_CERTIFICATION_DB[inputVal];
  
  if (!result) {
    if (inputVal.startsWith("NSC-") && inputVal.length >= 7) {
      result = SEED_CERTIFICATION_DB["NSC-FAKE"];
    } else {
      result = {
        status: "invalid",
        title: "UNVERIFIED CODE FORMAT",
        variety: "Unknown Source",
        purity: "0%",
        germinationRate: "Unknown",
        origin: "Unregistered Package Seal",
        notes: "CAUTION: Code formatting is incorrect. Verify the label. Planting this batch presents massive risk of failure or non-germination."
      };
    }
  }
  
  // Set styling classes
  resultBox.className = "verification-result " + result.status;
  
  if (result.status === "valid") {
    titleEl.innerHTML = `✓ ${result.title}`;
    descEl.textContent = `Variety: ${result.variety} • Germination: ${result.germinationRate} • Purity: ${result.purity}`;
    metaEl.innerHTML = `<strong>Origin:</strong> ${result.origin}<br><strong>Note:</strong> ${result.notes}`;
  } else if (result.status === "warning") {
    titleEl.innerHTML = `⚠️ ${result.title}`;
    descEl.textContent = `Variety: ${result.variety} • Germination: ${result.germinationRate} • Purity: ${result.purity}`;
    metaEl.innerHTML = `<strong>Origin:</strong> ${result.origin}<br><strong>Note:</strong> ${result.notes}`;
  } else {
    titleEl.innerHTML = `❌ ${result.title}`;
    descEl.textContent = `Variety: Unverified • Purity/Germination: Unknown`;
    metaEl.innerHTML = `<strong>Source:</strong> ${result.origin}<br><strong>Danger:</strong> ${result.notes}`;
  }
}

// ----------------------------------------------------
// Reseeding Window Advisor Suitability Evaluator
// ----------------------------------------------------

function evaluateReseeding(event) {
  event.preventDefault();
  
  const moistureVal = parseFloat(document.getElementById("reseed-moisture").value) || 0;
  const tempVal = parseFloat(document.getElementById("reseed-temp").value) || 0;
  const daysVal = parseInt(document.getElementById("reseed-days").value) || 0;
  
  let score = 100;
  let advice = "";
  
  // 1. Moisture evaluation
  if (moistureVal > 75) {
    score -= 25;
    advice += `Soil moisture is critically high (${moistureVal}%). High risk of seed rot, damping-off, and fungal infestation. `;
  } else if (moistureVal < 30) {
    score -= 25;
    advice += `Soil moisture is extremely dry (${moistureVal}%). Seed germination requires irrigation or rainfall before replanting. `;
  } else {
    advice += "Soil moisture levels are optimal for seed contact. ";
  }
  
  // 2. Temperature evaluation
  if (tempVal < 18) {
    score -= 20;
    advice += `Temperature is too cold (${tempVal}°C). Germination vigor will be extremely low and seedlings may stunt. `;
  } else if (tempVal > 38) {
    score -= 15;
    advice += `High heat warning (${tempVal}°C). Seedlings risk heat scorch and square shedding. `;
  } else {
    advice += "Temperature conditions support high vigor germination. ";
  }
  
  // 3. Days since flood
  if (daysVal < 3) {
    score -= 30;
    advice += `Too close to the last flood (${daysVal} days). Silt deposits are still sealing the soil surface and roots cannot respire. `;
  } else if (daysVal < 6) {
    score -= 10;
    advice += `Soil is drying out (${daysVal} days post flood). Shallow cultivation is recommended to aerate before drilling. `;
  } else {
    advice += `Sufficient drying days elapsed (${daysVal} days). `;
  }
  
  const resultsBox = document.getElementById("reseed-results-box");
  const scoreBadge = document.getElementById("reseed-score-badge");
  const adviceText = document.getElementById("reseed-advice-text");
  
  if (resultsBox && scoreBadge && adviceText) {
    resultsBox.style.display = "block";
    
    if (score >= 80) {
      scoreBadge.className = "route-safety-badge safe";
      scoreBadge.textContent = `Score: ${score} (Optimal)`;
      adviceText.textContent = advice + "SUMMARY: Optimal replanting window detected! Proceed with Bt certified hybrids immediately.";
    } else if (score >= 50) {
      scoreBadge.className = "route-safety-badge alert";
      scoreBadge.textContent = `Score: ${score} (Caution)`;
      adviceText.textContent = advice + "SUMMARY: Sub-optimal replanting conditions. Reseed with caution, and ensure seed dressing germicide treatments are applied.";
    } else {
      scoreBadge.className = "route-safety-badge blocked";
      scoreBadge.textContent = `Score: ${score} (Danger)`;
      adviceText.textContent = advice + "SUMMARY: CRITICAL RISK. Delay reseeding. Allow the field to drain and dry for at least 3-4 more days.";
    }
  }
}

// ----------------------------------------------------
// Emergency Supply Calculator
// ----------------------------------------------------

function calculateSupplies(event) {
  event.preventDefault();
  
  const acres = parseFloat(document.getElementById("calc-acres").value) || 0;
  const livestock = parseInt(document.getElementById("calc-livestock").value) || 0;
  
  // Localized Indian Agricultural rules:
  // - 12 sandbags per acre (min 50) for flood defense
  // - 45 Liters of water per livestock head per day + 50 Liters emergency base
  // - 2 packets of certified Bt seed reserve per acre (450g packets)
  // - 10 kg of livestock feed reserve per head per day
  
  const sandbags = Math.max(50, Math.ceil(acres * 12));
  const water = Math.ceil((livestock * 45) + 50);
  const seedBags = Math.ceil(acres * 2);
  const feed = livestock * 10;
  
  document.getElementById("calc-sandbags").textContent = sandbags.toLocaleString();
  document.getElementById("calc-water").textContent = water.toLocaleString();
  document.getElementById("calc-seed-bags").textContent = seedBags.toLocaleString();
  document.getElementById("calc-feed").textContent = feed.toLocaleString();
  
  // Flash animation trigger on the results cards
  const container = document.getElementById("calc-results-container");
  if (container) {
    container.style.animation = 'none';
    container.offsetHeight; /* trigger reflow */
    container.style.animation = 'fadeIn 0.4s ease';
  }
}

// ----------------------------------------------------
// Crowdsourced Farm Reports Logic
// ----------------------------------------------------

function renderIncidents() {
  const feedList = document.getElementById("incidents-feed-list");
  const countBadge = document.getElementById("reports-count-badge");
  if (!feedList) return;
  
  feedList.innerHTML = "";
  
  if (CROWDSOURCED_INCIDENTS.length === 0) {
    feedList.innerHTML = `<div style="text-align:center; padding: 1.5rem; color: var(--text-muted)">No recent incident reports.</div>`;
    if (countBadge) countBadge.textContent = "0 Active Reports";
    return;
  }
  
  if (countBadge) {
    countBadge.textContent = `${CROWDSOURCED_INCIDENTS.length} Active Reports`;
  }
  
  CROWDSOURCED_INCIDENTS.forEach(incident => {
    const card = document.createElement("div");
    card.className = "incident-card";
    
    card.innerHTML = `
      <div class="incident-header">
        <span class="incident-type-tag ${incident.typeClass}">${incident.type}</span>
        <span style="font-size: 0.75rem; color: var(--text-muted);">${incident.time}</span>
      </div>
      <p style="font-size: 0.85rem; font-weight: 600; color: var(--text-primary); margin-top: 0.2rem;">${incident.zone}</p>
      <p style="font-size: 0.85rem; color: var(--text-secondary);">${incident.desc}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top: 0.5rem; font-size: 0.75rem; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 0.5rem;">
        <span style="color: var(--text-muted);">✓ Verified by ${incident.confirmations} farms</span>
        <button class="btn btn-secondary" style="font-size: 0.7rem; padding: 0.2rem 0.5rem; border-color: rgba(255,255,255,0.06);" onclick="confirmIncident(${incident.id}, this)">Confirm Sighting</button>
      </div>
    `;
    feedList.appendChild(card);
  });
}

function confirmIncident(id, buttonEl) {
  const incident = CROWDSOURCED_INCIDENTS.find(i => i.id === id);
  if (incident) {
    incident.confirmations++;
    buttonEl.disabled = true;
    buttonEl.textContent = "Confirmed";
    buttonEl.style.backgroundColor = "var(--primary-glow)";
    buttonEl.style.color = "var(--primary)";
    renderIncidents();
  }
}

function submitIncidentReport(event) {
  event.preventDefault();
  
  const typeSelect = document.getElementById("incident-type");
  const zoneSelect = document.getElementById("incident-zone");
  const descText = document.getElementById("incident-desc");
  
  const type = typeSelect.value;
  let typeClass = "flood";
  if (type.includes("Pest")) typeClass = "pest";
  else if (type.includes("Seed")) typeClass = "seed";
  else if (type.includes("Drought")) typeClass = "drought";
  
  const newIncident = {
    id: Date.now(),
    type: type,
    typeClass: typeClass,
    zone: zoneSelect.value,
    desc: descText.value.trim(),
    time: "Just Now",
    confirmations: 1
  };
  
  CROWDSOURCED_INCIDENTS.unshift(newIncident);
  
  // Push an emergency pin to the map
  const mapCanvas = document.getElementById("map-canvas");
  if (mapCanvas) {
    const pin = document.createElement("div");
    pin.className = "map-pin shelter-loc crowdsourced-pin";
    
    // Pick random coordinates
    const topVal = Math.floor(Math.random() * 60 + 20) + "%";
    const leftVal = Math.floor(Math.random() * 60 + 20) + "%";
    pin.style.top = topVal;
    pin.style.left = leftVal;
    
    let pinColor = "#3b82f6";
    if (typeClass === "pest") pinColor = "#ef4444";
    else if (typeClass === "seed") pinColor = "#f59e0b";
    else if (typeClass === "drought") pinColor = "#fdba74";
    
    pin.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="${pinColor}"/>
        <circle cx="12" cy="9" r="2.5" fill="#000"/>
      </svg>
    `;
    pin.title = `Incident: ${type} - ${newIncident.desc}`;
    mapCanvas.appendChild(pin);
  }
  
  // Append to the alerts ticker
  const ticker = document.getElementById("alert-ticker");
  if (ticker) {
    const newSpan = document.createElement("span");
    newSpan.className = "ticker-item";
    newSpan.textContent = `CRITICAL COMMUNITY REPORT: ${type} in ${zoneSelect.value}. "${descText.value.trim()}"`;
    
    const items = ticker.querySelectorAll(".ticker-item");
    if (items.length >= 3) {
      items[0].remove();
    }
    ticker.appendChild(newSpan);
  }
  
  // Clear textarea
  descText.value = "";
  
  // Re-render list
  renderIncidents();
}

// ----------------------------------------------------
// Satellite connection & Sync Toggles
// ----------------------------------------------------

function toggleSatelliteConnection() {
  const dot = document.getElementById("system-status-dot");
  const statusText = document.getElementById("connection-status-text");
  const toggleBtn = document.getElementById("btn-toggle-connection");
  const alertBadge = document.getElementById("alert-badge");
  const badgeText = document.getElementById("badge-text");
  
  satelliteOnline = !satelliteOnline;
  
  if (satelliteOnline) {
    document.body.classList.remove("offline-active");
    if (dot) {
      dot.className = "status-dot";
      dot.style.backgroundColor = "";
      dot.style.boxShadow = "";
      dot.style.animation = "";
    }
    if (statusText) statusText.textContent = "Satellite: Active";
    if (toggleBtn) {
      toggleBtn.textContent = "Simulate Outage";
      toggleBtn.className = "btn btn-secondary";
    }
    if (alertBadge) {
      alertBadge.style.backgroundColor = "";
      alertBadge.style.borderColor = "";
      alertBadge.style.color = "";
    }
    if (badgeText) badgeText.textContent = "Active Alerts: Flood Watch";
    
    // Add offline alert notification bar hide
    const noticeBar = document.getElementById("offline-notice-bar");
    if (noticeBar) noticeBar.style.display = "none";
  } else {
    document.body.classList.add("offline-active");
    if (dot) {
      dot.className = "status-dot";
    }
    if (statusText) statusText.textContent = "Satellite: Outage";
    if (toggleBtn) {
      toggleBtn.textContent = "Restore Connection";
      toggleBtn.className = "btn btn-primary";
    }
    if (alertBadge) {
      alertBadge.style.backgroundColor = "rgba(245, 158, 11, 0.15)";
      alertBadge.style.borderColor = "rgba(245, 158, 11, 0.3)";
      alertBadge.style.color = "var(--warning)";
    }
    if (badgeText) badgeText.textContent = "Offline Mode: Cached DB";
    
    // Show offline notice bar
    let noticeBar = document.getElementById("offline-notice-bar");
    if (!noticeBar) {
      noticeBar = document.createElement("div");
      noticeBar.id = "offline-notice-bar";
      noticeBar.className = "offline-notice-bar";
      document.body.appendChild(noticeBar);
    }
    noticeBar.textContent = "Satellite network outage detected. Operating on local cache storage.";
    noticeBar.style.display = "block";
  }
}

function syncOfflineDatabase() {
  const syncBtn = document.getElementById("btn-sync-database");
  const logMsg = document.getElementById("sync-log-msg");
  
  if (!syncBtn || !logMsg) return;
  
  const originalText = syncBtn.textContent;
  syncBtn.disabled = true;
  syncBtn.textContent = "Syncing...";
  logMsg.textContent = "Sync in progress...";
  
  setTimeout(() => {
    syncBtn.disabled = false;
    syncBtn.textContent = originalText;
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    logMsg.textContent = `Last Sync: ${timeStr}`;
    
    if (satelliteOnline) {
      simulateLiveAlertUpdate();
    }
  }, 1200);
}

// ----------------------------------------------------
// Alert Engine Simulation
// ----------------------------------------------------

const SAMPLE_ALERTS = [
  "Monsoon flood warnings active in Warangal. KVK seed centers preparing grain bags.",
  "Bt Cotton refuge compliance is highly advised for late replanting zones.",
  "Damping-off warnings issued for waterlogged fields. Apply Blitox germicide.",
  "High winds alert: protect newly reseeded areas with straw or mulching.",
  "Satellite scanning completed. National Seeds certification logs updated."
];

function simulateLiveAlertUpdate() {
  const ticker = document.getElementById("alert-ticker");
  if (!ticker) return;
  
  // Pick random alert
  const randAlert = SAMPLE_ALERTS[Math.floor(Math.random() * SAMPLE_ALERTS.length)];
  
  // Keep first two warnings, append/rotate the new one
  const items = ticker.querySelectorAll(".ticker-item");
  if (items.length >= 3) {
    items[0].remove();
  }
  
  const newSpan = document.createElement("span");
  newSpan.className = "ticker-item";
  newSpan.textContent = randAlert;
  ticker.appendChild(newSpan);
  
  // Modulate the stage indicator randomly for realism
  const floodVal = document.getElementById("val-flood");
  if (floodVal) {
    const currentFlood = parseFloat(floodVal.textContent) || 4.0;
    const change = (Math.random() - 0.5) * 0.4;
    const newFlood = Math.max(1.2, (currentFlood + change)).toFixed(1);
    floodVal.textContent = `${newFlood} m`;
    
    const floodCard = document.getElementById("card-flood");
    const meta = floodCard.querySelector(".card-meta");
    if (newFlood > 3.4) {
      floodCard.className = "glass-card danger";
      meta.className = "card-meta danger-text";
      meta.textContent = `⚠️ ${(newFlood - 3.4).toFixed(1)}m above warning level`;
    } else {
      floodCard.className = "glass-card success";
      meta.className = "card-meta success-text";
      meta.textContent = `✓ Safe levels (Warning is 3.4m)`;
    }
  }
}
