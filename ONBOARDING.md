# RoleRoad AI — Project Onboarding Guide

Welcome to the team! This document explains everything you need to get started working on **RoleRoad AI** — a career roadmap web application built with Python (FastAPI) on the backend and React on the frontend.

Read this fully before starting your individual task file.

---

## What Is This Project?

RoleRoad AI is a web app that:
- Lets a user pick a target tech role (e.g., "Machine Learning Engineer")
- Takes in their current skills
- Uses AI (Claude by Anthropic) to generate a personalized roadmap with skill gaps, certifications, project ideas, and a readiness score
- Has an **Instructor Mode** where a mentor can upload a list of students and analyze all of them at once
- Has a **chatbot** that answers career questions

The app is already partially built. Your job is to complete a specific feature assigned to you.

---

## Tools You Need to Install

Install these before anything else:

### 1. Git
Used to download the code and save your changes.
- Download: https://git-scm.com/downloads
- After installing, open Terminal (Mac/Linux) or Git Bash (Windows) and run:
  ```
  git --version
  ```
  You should see something like `git version 2.x.x`

### 2. Python 3.11+
The backend (server) is written in Python.
- Download: https://www.python.org/downloads/
- After installing, check:
  ```
  python3 --version
  ```

### 3. Node.js 20+
The frontend (website) is built with React, which needs Node.js.
- Download: https://nodejs.org/en (choose LTS version)
- After installing, check:
  ```
  node --version
  npm --version
  ```

### 4. VS Code (recommended editor)
- Download: https://code.visualstudio.com/
- Install these VS Code extensions:
  - **Python** (by Microsoft)
  - **ES7+ React/Redux/GraphQL React-Native snippets**
  - **Tailwind CSS IntelliSense**
  - **Prettier – Code formatter**

---

## Getting the Code

Your mentor will share the GitHub repository link. Once you have it:

```bash
# 1. Clone the repo (downloads all code to your computer)
git clone <repo-link-from-mentor>

# 2. Enter the project folder
cd roleroad-ai

# 3. Check that files are there
ls
```

You should see: `backend/`, `frontend/`, `tasks/`, `start.sh`, `ONBOARDING.md`

---

## Project Folder Structure (What Each File Does)

```
roleroad-ai/
│
├── backend/                     ← Python server (the "brain" of the app)
│   ├── main.py                  ← ALL backend code lives here. Routes, AI calls, logic.
│   ├── requirements.txt         ← List of Python packages needed
│   └── .env                     ← Secret keys (API keys). Never share this file.
│
├── frontend/                    ← React website (what users see)
│   ├── index.html               ← The single HTML page (entry point)
│   ├── vite.config.js           ← Build tool config — proxies /api calls to backend
│   ├── tailwind.config.js       ← CSS utility config
│   └── src/
│       ├── main.jsx             ← Starts the React app
│       ├── App.jsx              ← Controls which screen (step) is shown
│       ├── index.css            ← Global styles and utility classes
│       └── components/
│           ├── HeroStep.jsx     ← Screen 1: pick your target role
│           ├── SkillsStep.jsx   ← Screen 2: enter your current skills
│           ├── Dashboard.jsx    ← Screen 3: shows the full analysis in tabs
│           ├── Chatbot.jsx      ← Floating AI chatbot (bottom-right button)
│           ├── InstructorView.jsx ← Instructor mode: upload/analyze many students
│           └── tabs/            ← Each tab on the Dashboard is its own file:
│               ├── Overview.jsx       ← Readiness score, salary, strengths
│               ├── SkillGap.jsx       ← Skills you have vs. skills you're missing
│               ├── ToolStack.jsx      ← Tools/technologies to learn
│               ├── RoadmapView.jsx    ← Phased learning timeline
│               ├── Certifications.jsx ← Recommended certifications
│               ├── ProjectIdeas.jsx   ← Portfolio project ideas
│               └── InterviewPrep.jsx  ← Interview questions and tips
│
├── tasks/                       ← Your task files (one per team member)
│   ├── abhinaya-task.md
│   ├── niharika-task.md
│   ├── harshitha-task.md
│   └── srikar-task.md
│
└── start.sh                     ← One-command script to run the whole app
```

---

## Setting Up the Backend

```bash
# 1. Go into the backend folder
cd backend

# 2. Create a virtual environment (isolated Python space for this project)
python3 -m venv .venv

# 3. Activate it
# On Mac/Linux:
source .venv/bin/activate
# On Windows:
.venv\Scripts\activate

# 4. Install all required packages
pip install -r requirements.txt

# 5. Create your .env file
cp .env.example .env
```

Now open `backend/.env` in VS Code and add the API key your mentor gives you:
```
ANTHROPIC_API_KEY=sk-ant-...
```

---

## Setting Up the Frontend

```bash
# 1. Open a NEW terminal window/tab
# 2. Go into the frontend folder
cd frontend

# 3. Install all packages
npm install
```

---

## Running the App

You need **two terminal windows** open at the same time.

**Terminal 1 — Backend:**
```bash
cd backend
source .venv/bin/activate   # (Mac/Linux) or .venv\Scripts\activate (Windows)
uvicorn main:app --reload --port 8000
```
You should see: `Uvicorn running on http://127.0.0.1:8000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
You should see: `Local: http://localhost:5173`

Open your browser and go to: **http://localhost:5173**

---

## How the App Works (Data Flow)

```
User picks role → types skills → clicks "Generate Roadmap"
       ↓
React (frontend) sends a POST request to /api/analyze
       ↓
FastAPI (backend/main.py) receives it → builds a prompt → sends to Claude AI
       ↓
Claude returns a JSON object with the roadmap data
       ↓
Backend sends JSON back to React
       ↓
React displays it in the Dashboard tabs
```

---

## Saving Your Work with Git

Always work on your own branch — never push directly to `main`.

```bash
# Create your own branch (do this once)
git checkout -b feature/your-name-task-name
# example: git checkout -b feature/harshitha-progress-tracker

# After making changes, save them:
git add .
git commit -m "describe what you did"

# Push your branch to GitHub
git push origin feature/your-name-task-name
```

Then open a Pull Request on GitHub so your mentor can review.

---

## When You're Stuck

1. Read the error message carefully — it usually tells you exactly what's wrong
2. Google the exact error message
3. Check: https://fastapi.tiangolo.com/tutorial/ (backend help)
4. Check: https://react.dev/learn (frontend help)
5. Ask your mentor with: **your error message + the file + line number**

---

Now open your individual task file in the `tasks/` folder.
