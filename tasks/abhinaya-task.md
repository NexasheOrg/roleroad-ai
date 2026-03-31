# Task Assignment — Abhinaya Kamatam
**Email:** kamatamabhinaya11@gmail.com
**Skills:** Java, SQL, Excel, Data Analysis, Machine Learning, Power BI/Tableau, Cloud Basics
**Target Role:** Software Developer
**Available:** 5–10 hours/week

---

## Your Task: Save & Retrieve Past Analyses (Database Layer)

### What This Feature Does
Right now, every time a user generates a roadmap, it disappears when they close the browser. You're building a **save system** using a database so that:
- Analyses are saved automatically after they're generated
- Users can see a list of their past roadmaps
- Users can reload a previous analysis without re-generating it

This is a **backend task** — you'll be writing Python code in `backend/main.py`. Think of it like building a REST API with Spring Boot and MySQL in Java, except here it's Python with FastAPI and SQLite.

The concepts are exactly the same — tables, queries, CRUD endpoints. The syntax is just different.

---

## Before You Start

1. Read `ONBOARDING.md` fully and get the app running
2. Open the app, generate a roadmap, look at what comes back
3. Open `backend/main.py` and read the whole file — understand how the existing `/api/analyze` endpoint works
4. Then come back here and start your task

---

## File You Will Primarily Work In

```
backend/main.py
```

---

## Concepts to Know Before Starting

| Java / MySQL you know | Python / SQLite equivalent |
|---|---|
| `import java.sql.*` | `import sqlite3` |
| `DriverManager.getConnection(...)` | `sqlite3.connect("roleroad.db")` |
| `PreparedStatement` | `cursor.execute("...", (value,))` |
| `ResultSet` | `cursor.fetchall()` or `cursor.fetchone()` |
| `CREATE TABLE` SQL | Same SQL syntax |
| `INSERT INTO` SQL | Same SQL syntax |
| `SELECT * FROM` SQL | Same SQL syntax |

Python's `sqlite3` is a built-in module — no install needed. SQLite stores everything in a single file (`roleroad.db`) instead of a separate MySQL server, which makes it perfect for local development.

---

## Part 1 — Set Up the Database

**File:** `backend/main.py`

Find the line near the top that says:
```python
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
```

Add this block **right after it**:

```python
import sqlite3
from datetime import datetime

DB_PATH = "roleroad.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # This makes rows behave like dicts
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            target_role TEXT NOT NULL,
            skills TEXT NOT NULL,
            readiness_score INTEGER,
            summary TEXT,
            full_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

# Run on startup
init_db()
```

**What each column means:**
- `id` — auto-incrementing primary key (like AUTO_INCREMENT in MySQL)
- `target_role` — the role the user picked (e.g., "Data Scientist")
- `skills` — comma-separated list of skills they entered
- `readiness_score` — the score (0–100) from Claude
- `summary` — the short summary text
- `full_json` — the entire analysis stored as a JSON string
- `created_at` — timestamp when it was saved

---

## Part 2 — Auto-Save When Analysis is Generated

**File:** `backend/main.py`

Find the existing `/api/analyze` endpoint. It looks like this:
```python
@app.post("/api/analyze")
async def analyze(req: AnalyzeRequest):
    ...
    data = json.loads(raw)
    return data   # ← find this line
```

**Before the `return data` line**, add:
```python
    # Auto-save to database
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO analyses (target_role, skills, readiness_score, summary, full_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                req.target_role,
                ", ".join(req.current_skills),
                data.get("readiness_score"),
                data.get("summary", "")[:500],  # Store first 500 chars
                json.dumps(data),
                datetime.utcnow().isoformat()
            )
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"DB save error: {e}")  # Don't fail the whole request if save fails
```

The `?` placeholders work exactly like `?` in Java PreparedStatements — they prevent SQL injection.

---

## Part 3 — Get All Saved Analyses

**File:** `backend/main.py`

Add this new endpoint **after** the `/api/analyze` endpoint:

```python
@app.get("/api/saved-analyses")
def get_saved_analyses():
    """Return list of all previously generated roadmaps (without full JSON)."""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, target_role, skills, readiness_score, summary, created_at FROM analyses ORDER BY created_at DESC LIMIT 20"
    )
    rows = cursor.fetchall()
    conn.close()
    return {
        "analyses": [dict(row) for row in rows]
    }
```

---

## Part 4 — Get One Saved Analysis by ID

```python
@app.get("/api/saved-analyses/{analysis_id}")
def get_saved_analysis(analysis_id: int):
    """Return full analysis JSON for a specific saved roadmap."""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM analyses WHERE id = ?", (analysis_id,))
    row = cursor.fetchone()
    conn.close()

    if row is None:
        raise HTTPException(status_code=404, detail="Analysis not found")

    result = dict(row)
    result["analysis"] = json.loads(result["full_json"])
    del result["full_json"]
    return result
```

---

## Part 5 — Delete a Saved Analysis

```python
@app.delete("/api/saved-analyses/{analysis_id}")
def delete_saved_analysis(analysis_id: int):
    """Delete a saved roadmap by ID."""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM analyses WHERE id = ?", (analysis_id,))
    if cursor.fetchone() is None:
        conn.close()
        raise HTTPException(status_code=404, detail="Analysis not found")
    cursor.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
    conn.commit()
    conn.close()
    return {"message": "Deleted successfully"}
```

---

## Part 6 — Show Saved Analyses in the Frontend

**File:** `frontend/src/components/HeroStep.jsx`

At the bottom of the hero screen, add a "Recent Roadmaps" section. Find the `export default function HeroStep` component.

Add this state and fetch inside the component:
```jsx
const [recent, setRecent] = useState([])

useEffect(() => {
  fetch('/api/saved-analyses')
    .then(r => r.json())
    .then(d => setRecent(d.analyses || []))
    .catch(() => {})  // Silent fail if DB not ready
}, [])
```

Then add this JSX below the popular roles section:
```jsx
{recent.length > 0 && (
  <div className="w-full max-w-2xl mt-10">
    <p className="text-sm text-gray-600 mb-3">Recent roadmaps on this device:</p>
    <div className="space-y-2">
      {recent.slice(0, 5).map(a => (
        <div
          key={a.id}
          className="flex items-center justify-between glass rounded-xl px-4 py-3 hover:border-indigo-500/20 transition-all cursor-pointer"
          onClick={() => onRoleSelect(a.target_role)}
        >
          <div>
            <span className="text-sm font-medium text-gray-200">{a.target_role}</span>
            <span className="text-xs text-gray-600 ml-2">{a.skills.split(',').slice(0,3).join(', ')}</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold" style={{ color: a.readiness_score >= 70 ? '#22c55e' : a.readiness_score >= 40 ? '#f59e0b' : '#ef4444' }}>
              {a.readiness_score}/100
            </span>
            <span className="text-gray-700">{new Date(a.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
```

You'll need to add `useState, useEffect` to the import at the top of HeroStep.jsx if not already there:
```jsx
import { useState, useEffect } from 'react'
```

---

## Testing Your Work

1. Start the backend: `uvicorn main:app --reload --port 8000`
2. Check that `roleroad.db` file is created in the `backend/` folder
3. Open the API docs at: **http://localhost:8000/docs** — you should see your 3 new endpoints listed
4. Generate a roadmap in the app
5. In the API docs, click `GET /api/saved-analyses` → Execute — you should see your analysis in the list
6. Copy the `id` number from the result
7. Try `GET /api/saved-analyses/{id}` with that number — should return the full roadmap
8. Try `DELETE /api/saved-analyses/{id}` — should delete it
9. Restart the app and check that the homepage shows your saved roadmaps

---

## Submitting

1. Make sure the backend runs without errors
2. Push your branch to GitHub
3. Create a Pull Request titled: `feat: database persistence layer - Abhinaya`
4. In the PR description, paste:
   - Screenshot of `/api/saved-analyses` response in the browser or API docs
   - Screenshot of `roleroad.db` file in the backend folder
   - Screenshot of the "Recent roadmaps" section on the homepage

**Deadline: 2 weeks from receiving this task**
