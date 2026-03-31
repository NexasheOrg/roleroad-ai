# Task Assignment — Gundoji Srikar
**Email:** srikar7013@gmail.com
**Skills:** Data Analysis, Networking
**Degree:** B.Tech Cybersecurity
**Target Role:** Security Analyst
**Available:** 10–15 hours/week

---

## Your Task: UI Improvements + Role Comparison Feature

### What This Feature Does
You're building two things that make the app much more useful visually:

1. **Mobile-friendly fixes** — the app currently doesn't look great on phones. You'll fix the tab navigation and layout for small screens.
2. **Compare Two Roles** — a new page where a user can pick two roles (e.g., "Security Analyst" vs "DevOps Engineer") and see them side by side — scores, skills, salary, time to ready.

This is a **frontend task** — you'll write React and Tailwind CSS. No coding experience with these is expected — this document walks you through it step by step. You'll be reading existing code and adding to it.

---

## Before You Start

1. Read `ONBOARDING.md` fully and get the app running
2. Open the app on your phone (type your computer's IP + `:5173` on your phone browser, e.g. `192.168.1.5:5173`) and notice how the tabs look broken on small screens — that's what you'll fix
3. Read `frontend/src/components/Dashboard.jsx` — this controls the tabs
4. Read `frontend/src/index.css` — this has all the CSS utility classes
5. Then start your task

---

## Files You Will Work In

Primary:
```
frontend/src/components/Dashboard.jsx
frontend/src/components/CompareView.jsx   ← you will CREATE this file
frontend/src/App.jsx
```

Secondary:
```
frontend/src/index.css
frontend/src/components/HeroStep.jsx
```

---

## Part 1 — Fix Mobile Tab Navigation

**File:** `frontend/src/components/Dashboard.jsx`

### The Problem
On mobile, all 7 tab buttons (`Overview`, `Skill Gap`, `Tool Stack`, etc.) are crammed in one row and overflow off the screen.

### The Fix

Find this section in `Dashboard.jsx`:
```jsx
<div className="flex gap-1.5 overflow-x-auto pb-1 mb-6 scrollbar-hide">
```

Change it to:
```jsx
<div className="flex gap-1.5 overflow-x-auto pb-2 mb-6 -mx-4 px-4 md:mx-0 md:px-0">
```

This makes the tabs scroll horizontally on small screens without hiding the scrollbar awkwardly.

Also, in `frontend/src/index.css`, add this line inside `@layer base`:
```css
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
```

### Also Fix — the header breadcrumb on mobile

In `frontend/src/App.jsx`, find the breadcrumb section (the `Step 1 › Step 2` indicator in the header). On mobile, this is too wide.

Find:
```jsx
{step > 0 && mode === 'student' && (
  <div className="flex items-center gap-2 text-xs text-gray-500">
```

Change `"flex items-center gap-2 text-xs text-gray-500"` to:
```
"hidden md:flex items-center gap-2 text-xs text-gray-500"
```

The word `hidden` hides it on mobile. `md:flex` shows it on medium+ screens. This is how Tailwind handles responsive design — add screen size prefixes like `md:` in front of class names.

---

## Part 2 — Build the Compare Two Roles Page

This is the main feature. You're creating a brand new file.

### Step 1 — Create the file

Create: `frontend/src/components/CompareView.jsx`

Copy and paste this complete starter code:

```jsx
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Sparkles, ArrowLeftRight } from 'lucide-react'

const ROLES = [
  'Machine Learning Engineer', 'Data Scientist', 'MLOps Engineer',
  'Full Stack Developer', 'Backend Engineer', 'Frontend Engineer',
  'DevOps / Platform Engineer', 'Cloud Architect', 'Cybersecurity Analyst',
  'Security Engineer', 'Data Engineer', 'Software Developer',
  'Site Reliability Engineer', 'Data Analyst', 'NLP / LLM Engineer',
]

// This shows the score ring (same style as Overview tab)
function ScoreRing({ score, size = 80 }) {
  const r = size * 0.4
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size * 2} ${size * 2}`} className="-rotate-90">
        <circle cx={size} cy={size} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={size * 0.1} />
        <circle cx={size} cy={size} r={r} fill="none" stroke={color} strokeWidth={size * 0.1}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-extrabold" style={{ color, fontSize: size * 0.28 }}>{score}</span>
      </div>
    </div>
  )
}

// Shows a single column of role data
function RoleColumn({ role, analysis, skillsInput }) {
  if (!analysis) return (
    <div className="flex-1 glass-card p-6 flex items-center justify-center text-gray-600 text-sm min-h-[300px]">
      Waiting for analysis...
    </div>
  )
  const have = (analysis.required_skills || []).filter(s => s.user_has).length
  const total = (analysis.required_skills || []).length
  return (
    <div className="flex-1 glass-card p-5 space-y-4">
      <h3 className="font-bold text-lg text-center">{role}</h3>
      <div className="flex justify-center">
        <ScoreRing score={analysis.readiness_score} size={80} />
      </div>
      <p className="text-center text-xs text-gray-400">{analysis.readiness_label}</p>

      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        <div className="glass rounded-lg p-2">
          <div className="font-bold text-white">{analysis.estimated_months_to_ready}mo</div>
          <div className="text-gray-600">to ready</div>
        </div>
        <div className="glass rounded-lg p-2">
          <div className={`font-bold ${analysis.market_demand === 'High' ? 'text-green-400' : 'text-yellow-400'}`}>
            {analysis.market_demand}
          </div>
          <div className="text-gray-600">demand</div>
        </div>
        <div className="glass rounded-lg p-2">
          <div className="font-bold text-green-400">${Math.round(analysis.salary_range?.entry_usd / 1000)}k</div>
          <div className="text-gray-600">entry salary</div>
        </div>
        <div className="glass rounded-lg p-2">
          <div className="font-bold text-blue-400">{have}/{total}</div>
          <div className="text-gray-600">skills match</div>
        </div>
      </div>

      <div>
        <p className="text-xs text-gray-600 mb-1.5">Top skills needed:</p>
        <div className="flex flex-wrap gap-1.5">
          {(analysis.required_skills || []).filter(s => s.importance === 'Critical').slice(0, 5).map((s, i) => (
            <span key={i} className={`text-xs px-2 py-0.5 rounded-full border ${
              s.user_has
                ? 'bg-green-900/30 text-green-400 border-green-800/40'
                : 'bg-red-900/30 text-red-400 border-red-800/40'
            }`}>
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs text-gray-600 mb-1.5">Roadmap phases:</p>
        {(analysis.roadmap_phases || []).map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-xs text-gray-400 py-1 border-b border-white/5 last:border-0">
            <span className="w-5 h-5 rounded-full bg-indigo-900 text-indigo-300 flex items-center justify-center text-[10px] font-bold shrink-0">{p.phase}</span>
            <span>{p.title}</span>
            <span className="ml-auto text-gray-600 shrink-0">{p.duration_weeks}w</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CompareView({ onBack }) {
  const [role1, setRole1] = useState('')
  const [role2, setRole2] = useState('')
  const [skills, setSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis1, setAnalysis1] = useState(null)
  const [analysis2, setAnalysis2] = useState(null)

  async function analyzeRole(role) {
    const skillList = skills.split(',').map(s => s.trim()).filter(Boolean)
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_role: role, current_skills: skillList }),
    })
    return res.json()
  }

  async function compare() {
    if (!role1 || !role2) { alert('Please select both roles'); return }
    if (role1 === role2) { alert('Please select two different roles'); return }
    setLoading(true)
    setAnalysis1(null)
    setAnalysis2(null)
    try {
      // Run both analyses at the same time (parallel)
      const [a1, a2] = await Promise.all([analyzeRole(role1), analyzeRole(role2)])
      setAnalysis1(a1)
      setAnalysis2(a2)
    } catch (err) {
      alert('Comparison failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const roleSelect = (value, setter, otherValue) => (
    <select
      value={value}
      onChange={e => setter(e.target.value)}
      className="flex-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-indigo-500 text-sm"
    >
      <option value="" className="bg-gray-900">Select a role...</option>
      {ROLES.filter(r => r !== otherValue).map(r => (
        <option key={r} value={r} className="bg-gray-900">{r}</option>
      ))}
    </select>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-300 mb-6 transition-colors">
        ← Back
      </button>

      <div className="mb-8">
        <h2 className="text-3xl font-extrabold mb-2 flex items-center gap-3">
          <ArrowLeftRight className="text-indigo-400" size={28} />
          Compare Two Roles
        </h2>
        <p className="text-gray-500 text-sm">See how two target roles compare based on your current skills.</p>
      </div>

      {/* Setup form */}
      <div className="glass-card p-5 mb-6">
        <div className="flex flex-col md:flex-row items-center gap-3 mb-4">
          {roleSelect(role1, setRole1, role2)}
          <span className="text-gray-600 font-bold text-sm shrink-0">vs</span>
          {roleSelect(role2, setRole2, role1)}
        </div>

        <div className="mb-4">
          <label className="block text-xs text-gray-500 mb-1.5">Your current skills (comma-separated)</label>
          <input
            value={skills}
            onChange={e => setSkills(e.target.value)}
            placeholder="e.g. Python, SQL, Networking, Linux..."
            className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        <button
          onClick={compare}
          disabled={loading || !role1 || !role2}
          className="btn-primary flex items-center gap-2 text-sm py-2.5"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {loading ? 'Comparing... (takes ~30 seconds)' : 'Compare Roles'}
        </button>
      </div>

      {/* Results */}
      {(analysis1 || analysis2) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row gap-4"
        >
          <RoleColumn role={role1} analysis={analysis1} skillsInput={skills} />
          <RoleColumn role={role2} analysis={analysis2} skillsInput={skills} />
        </motion.div>
      )}

      {loading && (
        <div className="text-center py-10 text-gray-600 text-sm">
          <Loader2 size={24} className="animate-spin mx-auto mb-3 text-indigo-600" />
          Running both analyses in parallel...
        </div>
      )}
    </div>
  )
}
```

---

### Step 2 — Add a "Compare Roles" button to the hero screen

**File:** `frontend/src/components/HeroStep.jsx`

Find the stats section at the top (the div with "20+", "AI-Powered", "Instant"). Add Compare as a 4th stat, or better — add a button below the popular roles section:

```jsx
<div className="mt-8 text-center">
  <button
    onClick={onCompare}
    className="btn-ghost flex items-center gap-2 mx-auto text-sm"
  >
    <ArrowLeftRight size={14} /> Compare Two Roles
  </button>
</div>
```

You need to import `ArrowLeftRight` from lucide-react. At the top of `HeroStep.jsx`:
```jsx
import { Search, ArrowRight, TrendingUp, Zap, Target, ArrowLeftRight } from 'lucide-react'
```

Also add `onCompare` to the function signature:
```jsx
export default function HeroStep({ onRoleSelect, onCompare }) {
```

---

### Step 3 — Connect CompareView in App.jsx

**File:** `frontend/src/App.jsx`

Add the import at the top:
```jsx
import CompareView from './components/CompareView'
```

Add a new state variable:
```jsx
const [comparing, setComparing] = useState(false)
```

In the JSX where `step === 0` renders `HeroStep`, add the `onCompare` prop:
```jsx
<HeroStep onRoleSelect={handleRoleSelect} onCompare={() => setComparing(true)} />
```

Then add a new condition in the `AnimatePresence` block. Currently you have:
```jsx
} : step === 0 ? (
  <motion.div key="hero" {...fadeSlide}>
    <HeroStep ... />
  </motion.div>
) : step === 1 ? (
```

Change it to:
```jsx
} : comparing ? (
  <motion.div key="compare" {...fadeSlide}>
    <CompareView onBack={() => setComparing(false)} />
  </motion.div>
) : step === 0 ? (
  <motion.div key="hero" {...fadeSlide}>
    <HeroStep onRoleSelect={handleRoleSelect} onCompare={() => setComparing(true)} />
  </motion.div>
) : step === 1 ? (
```

---

## Testing Your Work

### Mobile fix test:
1. Open the app on your phone (same WiFi) or make the browser window very narrow
2. Go to Dashboard → check that all tabs are scrollable without overflowing
3. The header breadcrumb should be hidden on narrow screens

### Compare test:
1. Click "Compare Two Roles" on the home screen
2. Select two roles, type some skills, click Compare
3. Wait ~30 seconds — both columns should appear side by side
4. Try it on mobile — the columns should stack vertically

---

## Submitting

1. Push your branch to GitHub
2. Create a Pull Request titled: `feat: compare roles + mobile fixes - Srikar`
3. Include screenshots of:
   - The Compare page with two roles analyzed side by side
   - The app on a mobile screen (or narrow browser) with tabs scrolling properly
   - The home screen showing the "Compare Two Roles" button

**Deadline: 2.5 weeks from receiving this task (you have more hours available)**
