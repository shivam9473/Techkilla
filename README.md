# TechKilla - AI Automation Agency

[![CI Pipeline](https://github.com/shivam9473/Techkilla/actions/workflows/ci.yml/badge.svg)](https://github.com/shivam9473/Techkilla/actions/workflows/ci.yml)
[![CD Release](https://github.com/shivam9473/Techkilla/actions/workflows/cd.yml/badge.svg)](https://github.com/shivam9473/Techkilla/actions/workflows/cd.yml)
[![Node.js 22](https://img.shields.io/badge/Node.js-22%20LTS-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

Simple systems for complicated businesses. TechKilla unites AI, automation, custom software, and interactive experiences, engineered around how teams operate.

---

## 🚀 Overview

TechKilla operates across two unified worlds:
1. **World 01 · Systems (AI & Automation)**: AI Agents, autonomous workflow pipelines, document automation, and enterprise integrations.
2. **World 02 · Experiences (Gaming & Interactive)**: Gamification engines, interactive digital platforms, and behavioral retention mechanics.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **HTML5 & Modern CSS**: Zero heavy frameworks, fluid clamp typography, dark mode, accessible semantic layout.
- **Client Script**: Async fetch submission directly integrated with the backend `/api/v1/inquiries` endpoint.

### Backend (Node.js 22 Enterprise Architecture)
- **Runtime**: Node.js 22 (`node:sqlite` built-in native zero-dependency persistent database).
- **Web Framework**: Express.js with modular REST routing and clean service-oriented architecture.
- **Security**: Helmet security headers, CORS origin management, express-rate-limit protection, and JWT + API-key role-based access.
- **Services**:
  - `aiConsultantService`: Implements the 5-phase **S-K-I-L-A** methodology (Scope, Knit, Implement, Launch, Accelerate). Built-in deterministic heuristics engine with optional OpenAI/Gemini LLM integration.
  - `leadScoringService`: Automatically analyzes client urgency, problem domain, and project stage into actionable priority scores (0-100).
  - `workflowAutomationService`: Live simulation engine for document triage, sentiment analysis, and smart auto-reply drafting.
  - `notificationService`: Asynchronous webhook and email alerts for inbound leads.

---

## 📡 API Specification

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | System status, uptime, memory, and database connectivity |
| `POST` | `/api/v1/inquiries` | Public (Rate-limited) | Submits contact form inquiry with automatic lead scoring |
| `GET` | `/api/v1/inquiries` | Admin | Lists & filters all inbound inquiries (search, stage, status) |
| `PATCH` | `/api/v1/inquiries/:id` | Admin | Updates inquiry status (`NEW`, `CONTACTED`, `PROPOSAL_SENT`, etc.) |
| `POST` | `/api/v1/consultation/scope` | Public | Generates AI architectural blueprint & SKILA roadmap |
| `GET` | `/api/v1/consultation/:id` | Public | Retrieves a previously generated project scope |
| `GET` | `/api/v1/automation/templates` | Public | Lists available automation agent templates |
| `POST` | `/api/v1/automation/simulate` | Public | Runs an interactive workflow simulation |
| `POST` | `/api/v1/newsletter/subscribe` | Public | Captures subscriber emails for insights |
| `POST` | `/api/v1/admin/login` | Public | Authenticates admin credentials and returns JWT |
| `GET` | `/api/v1/admin/stats` | Admin | Real-time lead metrics, funnel conversion & analytics |

---

## 💻 Quick Start & Running Locally

### Option 1: Native Node.js (Recommended)

```bash
# 1. Clone repository
git clone https://github.com/shivam9473/Techkilla.git
cd Techkilla

# 2. Enter backend directory and install dependencies
cd backend
npm install

# 3. Run automated test suite
npm test

# 4. Start the server
npm start
```

The application will be live at:
- **Landing Page**: `http://localhost:5000/`
- **Health Check**: `http://localhost:5000/api/v1/health`
- **API Documentation**: `http://localhost:5000/api`

### Option 2: One-Click Startup Script

**On Windows (PowerShell):**
```powershell
.\deploy.ps1
```

**On Linux / macOS:**
```bash
chmod +x deploy.sh
./deploy.sh
```

### Option 3: Docker Compose

```bash
docker compose up -d --build
```

---

## 🔄 CI/CD Pipelines

The repository includes enterprise-grade GitHub Actions workflows:

1. **Continuous Integration (`.github/workflows/ci.yml`)**:
   - Triggers on every `push` and `pull_request` to `main` / `master`.
   - **Automated Verification**:
     - Code integrity & syntax validation (`node --check`).
     - Dependency audit (`npm audit`).
     - Comprehensive unit and integration test suite (`npm test`).
   - **Container Validation**:
     - Validates `docker compose config`.
     - Builds Docker container to verify reproducible production artifacts.

2. **Continuous Deployment (`.github/workflows/cd.yml`)**:
   - Triggers on merge to `main` or release tag.
   - Builds multi-platform container images and publishes them to **GitHub Container Registry (GHCR)** at `ghcr.io/shivam9473/techkilla:latest`.

---

## 🔐 Admin Authentication

- **Default Email**: `admin@techkilla.com`
- **Default Password**: `admin123`
- **Default API Key**: `techkilla-secret-admin-key-2026` (Pass via header `X-Api-Key: techkilla-secret-admin-key-2026`)

---

## 📄 License

© 2026 TechKilla. All rights reserved.
