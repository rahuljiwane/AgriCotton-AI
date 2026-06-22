# AgriCotton AI - Krishi Emergency & Flood Assistant 🌾💧
**Track:** Agents for Good (Agricultural Crisis Response)

AgriCotton AI is a premium nature-tech web application designed to support Indian cotton farmers during major agricultural emergencies, including monsoonal flooding, drought stress, pink bollworm infestations, and duplicate/counterfeit seed packaging.

---

## 📸 Interface Preview
Below is the dashboard overview design depicting the nature-tech design system:

![AgriCotton AI Banner](./agricotton_banner.png)

---

## 🛠️ System Workflow

The following diagram illustrates how **AgriCotton AI** processes on-field parameters and crowd intelligence to deliver emergency assistance:

```mermaid
graph TD
    A[Farmer Input / Incidents] -->|Soil parameters / Pest logs| B(AgriCotton AI Core Engine)
    C[KVK Extension Databases] -->|Shelters / Seed Inventories| B
    D[Satellite Link / Local Cache] -->|Sync State| B
    B -->|Diagnostics| E[AI Treatment Advisory]
    B -->|Navigation| F[KVK Evacuation Routes]
    B -->|Calculations| G[Emergency Supply Card]
    E -->|Approved Chemicals| H[Blitox / Confidor / Coragen]
    F -->|Safety State| I[Safe / Alert / Blocked roads]
```

---

## 🚀 Key Features

*   **National Seeds Corporation (NSC) Seal Checker**: Verifies seed batch authenticity (e.g. `NSC-9842`), crop purity, and germination rates to protect farmers against uncertified black-market seed failures.
*   **Krishi Vigyan Kendra (KVK) Shelter Directory**: Locates nearby emergency centers (KVK Adilabad, Saurashtra APMC Yard, etc.) with coordinates, veterinary clinics, seed storage, and emergency amenities.
*   **Step-by-Step Evacuation Directions**: Provides safety-rated directions (Safe, Alert, Blocked) to emergency shelters, warning about flooded bypasses in real-time.
*   **Reseeding Window Evaluator**: Analyzes soil moisture, temperature, and elapsed drying days to generate a soil readiness score, preventing seed-rot during post-disaster replanting.
*   **Crowdsourced Community Incident Feed**: Allows local farmers to submit live reports of pests, waterlogging, or bad seeds. Reports update the global warning ticker and map pins instantly.
*   **Satellite Outage Sync Simulator**: Simulates on-field connectivity losses, toggleable to showcase localized offline database cache operation.

---

## 💻 Tech Stack
*   **Core**: HTML5, Vanilla JavaScript (ES6+).
*   **Styling**: Vanilla CSS3 (Glassmorphism, custom keyframe tickers, glowing status pulses).
*   **Web Server**: Nginx (Alpine).
*   **Containerization**: Docker.
*   **Hosting Target**: GCP Cloud Run / Google Cloud Storage.

---

## ⚡ Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/[YOUR_USERNAME]/AgriCotton-AI.git
   cd AgriCotton-AI
   ```

2. **Serve files using Python:**
   ```bash
   python -m http.server 8000
   ```
   *Open your browser and navigate to `http://localhost:8000` to interact with the dashboard.*

---

## ☁️ GCP Deployment (Cloud Run)

The repository includes a `Dockerfile` pre-configured with Nginx. To deploy to **GCP Cloud Run**:

1. Authenticate with Google Cloud:
   ```bash
   gcloud auth login
   gcloud config set project [YOUR_PROJECT_ID]
   ```

2. Deploy directly from source:
   ```bash
   gcloud run deploy agricotton-ai --source . --platform managed --allow-unauthenticated --region us-central1
   ```
