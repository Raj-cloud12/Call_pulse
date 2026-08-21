# CallPulse AI — Sales Dialer & Conversation Intelligence Platform

CallPulse AI is an AI-powered sales dialer and call-tracking platform for modern sales teams. It transforms sales operations from manual spreadsheets into an automated, data-driven revenue engine.

---

## 🌟 Core Features

- **Multi-Mode Smart Dialer**:
  - **Live Mic AI Mode**: Real-time browser microphone voice calling with live speech-to-text transcription.
  - **In-Call Real-Time AI Coach**: Live customer sentiment gauge and dynamic objection classification (budget, pricing, approval).
  - **ZegoCloud WebRTC Room**: Real-world 1-on-1 audio/video calling with shareable customer invite links.
  - **Automated Sales Call Simulator**: Realistic dialogue streaming for quick demonstrations.
  - **Twilio Voice Ready**: Outbound cellular phone calling integration.
- **AI Conversation Intelligence**:
  - Auto-generated Executive Call Summaries.
  - Buyer Intent & Sentiment Detection.
  - Dynamic AI Lead Score (0–100).
  - Identified Objections & Key Topics breakdown.
  - Tactical Next Steps & 1-Click Follow-up Scheduling.
- **Lead Management & Bulk Operations**:
  - Full CRUD with search, multi-criteria filtering, and CSV import/export.
  - Multi-select bulk lead distribution across sales reps with workload visibility.
- **9-Stage Visual Sales Pipeline**:
  - Interactive Kanban board (`NEW` ➔ `ASSIGNED` ➔ `CALLED` ➔ `CONNECTED` ➔ `INTERESTED` ➔ `FOLLOW-UP` ➔ `DEMO` ➔ `NEGOTIATION` ➔ `CONVERTED`).
- **Executive Analytics & Rep Leaderboards**:
  - Daily calling volume trends, outcome donut charts, conversion funnels, and performance leaderboards.
- **Follow-up & Overdue Risk Automation**:
  - Smart queues for *Today's Due*, *Overdue Deals*, and *Upcoming Appointments*.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React, Recharts, Canvas-Confetti, Axios.
- **Real-Time Voice & WebRTC**: Web Speech Recognition API, ZEGOCLOUD WebRTC SDK, Web Audio API synthesizer.
- **Backend**: FastAPI (Python 3.14), Uvicorn, Pydantic v2, Pandas, OpenPyXL.
- **Database**: SQLite 3 with Async SQLAlchemy 2.0 & `aiosqlite`.
- **AI Engine**: Groq Cloud (LLaMA 3.3 / GPT-OSS), Google Gemini API, Contextual NLP Inference Fallback.
- **Auth & Security**: JWT tokens (`python-jose`), Passlib password hashing, Role-Based Access Control (RBAC).

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install fastapi uvicorn sqlalchemy aiosqlite python-jose passlib bcrypt httpx pandas openpyxl pydantic
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
API Documentation will be available at: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open your browser at: `http://localhost:5173`

---

## 🔑 Pre-Seeded Demo Accounts

| Role | Name | Email | Password |
|---|---|---|---|
| **Sales Manager** | Vikram Sethi | `manager@callpulse.ai` | `demo123` |
| **Salesperson (AE)** | Priya Sharma | `sales@callpulse.ai` | `demo123` |
| **Salesperson (Rep)** | Ravi Kumar | `ravi@callpulse.ai` | `demo123` |

---

## 📄 License
MIT License
