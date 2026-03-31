# Task Assignment — Harshitha Bandi
**Email:** harshithabandi351@gmail.com
**Skills:** Python, SQL, Machine Learning, Web Development, Git/GitHub
**Target Role:** Machine Learning Engineer
**Available:** 5–10 hours/week

---

## Your Task: Progress Tracker for the Roadmap

### What This Feature Does
Right now, when a user gets their roadmap, they can read all the phases — but there's no way to track which phases they've completed. You're building a **progress tracker** so users can:
- Check off roadmap phases as they complete them
- See a visual progress bar showing how far they've come
- Have their progress saved in the browser (so it's still there when they come back)

This feature lives in the frontend and a small backend piece.

---

## Before You Start

1. Read `ONBOARDING.md` fully and get the app running on your computer
2. Navigate to the app, pick a role, enter skills, generate a roadmap
3. Click on the **Roadmap** tab — this is what you'll be improving
4. Read the file `frontend/src/components/tabs/RoadmapView.jsx` fully before writing any code

---

## File You Will Primarily Work In

```
frontend/src/components/tabs/RoadmapView.jsx
```

Secondary file (small addition):
```
frontend/src/components/tabs/Overview.jsx
```

---

## Part 1 — Mark Phases as Complete (Frontend)

**File:** `frontend/src/components/tabs/RoadmapView.jsx`

### What's Already There
Each phase is shown as a card with a number bubble, title, duration, and expandable details. Look for the `phases.map(...)` loop — that's where each phase card is rendered.

### What You Need to Add

**Step 1 — Add state to track which phases are done**

At the top of the `RoadmapView` component, add this:
```jsx
const [completed, setCompleted] = useState(() => {
  const saved = localStorage.getItem('roadmap-completed')
  return saved ? JSON.parse(saved) : []
})
```

This reads saved progress from the browser's localStorage when the component loads.

**Step 2 — Add a function to toggle a phase complete/incomplete**
```jsx
function toggleComplete(phaseNumber) {
  setCompleted(prev => {
    const updated = prev.includes(phaseNumber)
      ? prev.filter(n => n !== phaseNumber)
      : [...prev, phaseNumber]
    localStorage.setItem('roadmap-completed', JSON.stringify(updated))
    return updated
  })
}
```

**Step 3 — Add a checkbox button inside each phase card**

Inside the phase card (inside the `phases.map` loop), add a button that calls `toggleComplete`:
```jsx
<button
  onClick={(e) => { e.stopPropagation(); toggleComplete(phase.phase) }}
  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all ${
    completed.includes(phase.phase)
      ? 'bg-green-900/40 text-green-400 border-green-700/40'
      : 'border-white/10 text-gray-600 hover:text-white hover:border-white/20'
  }`}
>
  {completed.includes(phase.phase) ? '✓ Completed' : 'Mark Complete'}
</button>
```

Place this button inside the header section of each phase card, next to the duration badge.

**Step 4 — Make completed phases look different**

When a phase is completed, change its left circle to green. Find the phase dot div and update it conditionally:
```jsx
className={`absolute left-0 top-4 w-[46px] h-[46px] rounded-full border-2 flex items-center justify-center text-white font-bold text-sm shadow-lg ${
  completed.includes(phase.phase)
    ? 'border-green-500 bg-green-600'
    : color
}`}
```

**Step 5 — Add a progress bar at the top of the Roadmap tab**

Above the timeline, add:
```jsx
<div className="glass-card p-4 mb-5">
  <div className="flex items-center justify-between mb-2 text-sm">
    <span className="text-gray-400">Your Progress</span>
    <span className="font-bold text-white">{completed.length} / {phases.length} phases</span>
  </div>
  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
    <div
      className="h-full bg-green-500 rounded-full transition-all duration-500"
      style={{ width: `${phases.length ? (completed.length / phases.length) * 100 : 0}%` }}
    />
  </div>
  {completed.length === phases.length && phases.length > 0 && (
    <p className="text-xs text-green-400 mt-2 text-center">All phases complete! You're ready to apply.</p>
  )}
</div>
```

---

## Part 2 — Show Progress on the Overview Tab (Frontend)

**File:** `frontend/src/components/tabs/Overview.jsx`

The Overview tab shows the readiness score, summary, strengths etc. Add a small progress card here too.

### What to Add

In the `Overview` component, it receives `analysis` as a prop. You need to also read the localStorage progress:

```jsx
const completed = JSON.parse(localStorage.getItem('roadmap-completed') || '[]')
const totalPhases = analysis.roadmap_phases?.length || 0
const progressPct = totalPhases ? Math.round((completed.length / totalPhases) * 100) : 0
```

Then add a card in the JSX (after the score+summary section):
```jsx
{totalPhases > 0 && (
  <div className="glass-card p-4 flex items-center gap-4">
    <div className="text-2xl font-extrabold text-green-400">{progressPct}%</div>
    <div className="flex-1">
      <div className="text-sm font-medium mb-1">Roadmap Progress</div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 rounded-full" style={{ width: `${progressPct}%` }} />
      </div>
      <div className="text-xs text-gray-600 mt-1">{completed.length} of {totalPhases} phases completed</div>
    </div>
  </div>
)}
```

---

## Part 3 — Backend: Quiz Generator Endpoint

**File:** `backend/main.py`

Add a new API endpoint that generates a short quiz for a given skill. This helps users test themselves on what they've learned in a phase.

### Add This at the Bottom of main.py

```python
@app.post("/api/quiz")
async def generate_quiz(payload: dict):
    skill = payload.get("skill", "")
    role = payload.get("role", "")
    if not skill:
        raise HTTPException(status_code=400, detail="skill is required")

    prompt = f"""Generate 5 multiple-choice quiz questions to test knowledge of "{skill}" for someone preparing for a {role} role.
Return ONLY a JSON array with this structure:
[
  {{
    "question": "<question text>",
    "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
    "answer": "A",
    "explanation": "<one sentence explanation>"
  }}
]
Return ONLY the JSON array."""

    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1200,
        messages=[{{"role": "user", "content": prompt}}],
    )
    raw = clean_json_response(message.content[0].text)
    questions = json.loads(raw)
    return {{"questions": questions}}
```

### Add a Quiz Button in RoadmapView.jsx

Inside each expanded phase, add a button:
```jsx
<button
  onClick={() => fetchQuiz(phase.skills_to_learn[0])}
  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
>
  Take a quiz on this phase →
</button>
```

And the fetch function at the top of the component:
```jsx
const [quiz, setQuiz] = useState(null)
const [quizLoading, setQuizLoading] = useState(false)

async function fetchQuiz(skill) {
  setQuizLoading(true)
  const res = await fetch('/api/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, role: 'your target role' })
  })
  const data = await res.json()
  setQuiz(data.questions)
  setQuizLoading(false)
}
```

Display the quiz questions below the phase content when `quiz` is not null.

---

## Testing Your Work

1. Generate a roadmap for any role
2. Go to the Roadmap tab
3. Click "Mark Complete" on a phase — it should turn green
4. Refresh the page — progress should still be there
5. Go to Overview tab — progress bar should show
6. Go back to Roadmap, click again to uncheck — it should go back
7. Test the quiz button on a phase (make sure backend is running)

---

## Submitting

1. Make sure everything works without errors in the browser console (press F12 → Console tab)
2. Push your branch to GitHub
3. Create a Pull Request titled: `feat: progress tracker and quiz - Harshitha`
4. In the PR description, paste 2-3 screenshots of:
   - Progress bar with some phases completed
   - Overview tab showing progress
   - Quiz questions displayed

**Deadline: 2 weeks from receiving this task**
