import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Users, Loader2, ChevronDown, ChevronUp, Search, Plus, X, Sparkles, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

const SCORE_COLOR = s => s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444'
const SCORE_LABEL = s => s >= 80 ? 'Job-Ready' : s >= 60 ? 'Advanced' : s >= 40 ? 'Intermediate' : s >= 20 ? 'Novice' : 'Beginner'

function MiniScore({ score }) {
  const color = SCORE_COLOR(score)
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-10 h-10">
        <svg viewBox="0 0 40 40" className="-rotate-90">
          <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="4"
            strokeDasharray={`${2 * Math.PI * 16}`}
            strokeDashoffset={`${2 * Math.PI * 16 * (1 - score / 100)}`}
            strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold" style={{ color }}>{score}</span>
      </div>
      <span className="text-xs font-medium" style={{ color }}>{SCORE_LABEL(score)}</span>
    </div>
  )
}

function CandidateCard({ result }) {
  const [expanded, setExpanded] = useState(false)
  const { name, email, target_role, linkedin, github, resume_url, analysis, error } = result

  return (
    <div className="glass-card overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/3 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-full bg-indigo-900 flex items-center justify-center font-bold text-indigo-300 text-sm shrink-0">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-sm text-white truncate">{name}</div>
            <div className="text-xs text-gray-500 truncate">{email} · {target_role}</div>
          </div>
        </div>

        <div className="flex items-center gap-4 ml-4">
          {analysis && <MiniScore score={analysis.readiness_score} />}
          {error && <span className="text-xs text-red-400">Error</span>}
          <div className="flex items-center gap-2">
            {linkedin && <a href={linkedin} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-blue-500 hover:text-blue-400"><ExternalLink size={12} /></a>}
            {github && <a href={github} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-gray-500 hover:text-gray-300"><ExternalLink size={12} /></a>}
          </div>
          {expanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
        </div>
      </div>

      {expanded && analysis && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-white/5 p-4 space-y-4"
        >
          <p className="text-sm text-gray-400">{analysis.summary}</p>

          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="glass rounded-lg p-2.5">
              <div className="font-bold text-white">{analysis.estimated_months_to_ready}mo</div>
              <div className="text-gray-600">to ready</div>
            </div>
            <div className="glass rounded-lg p-2.5">
              <div className="font-bold text-white">{analysis.skill_gaps?.length || 0}</div>
              <div className="text-gray-600">skill gaps</div>
            </div>
            <div className="glass rounded-lg p-2.5">
              <div className={`font-bold ${analysis.market_demand === 'High' ? 'text-green-400' : 'text-yellow-400'}`}>{analysis.market_demand}</div>
              <div className="text-gray-600">demand</div>
            </div>
          </div>

          {analysis.skill_gaps?.length > 0 && (
            <div>
              <p className="text-xs text-gray-600 mb-2">Critical gaps:</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.skill_gaps.filter(g => g.impact === 'High').map((g, i) => (
                  <span key={i} className="text-xs bg-red-900/30 text-red-400 border border-red-800/40 px-2 py-0.5 rounded-full">{g.skill}</span>
                ))}
              </div>
            </div>
          )}

          {analysis.quick_wins?.length > 0 && (
            <div>
              <p className="text-xs text-gray-600 mb-2">Recommended next steps:</p>
              <ul className="space-y-1">
                {analysis.quick_wins.slice(0, 3).map((w, i) => (
                  <li key={i} className="text-xs text-gray-400 flex items-start gap-1.5">
                    <span className="text-indigo-600 mt-0.5">→</span> {w}
                </li>
                ))}
              </ul>
            </div>
          )}

          {resume_url && (
            <a href={resume_url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <ExternalLink size={11} /> View Resume
            </a>
          )}
        </motion.div>
      )}

      {expanded && error && (
        <div className="border-t border-white/5 p-4 text-xs text-red-400">
          Analysis failed: {error}
        </div>
      )}
    </div>
  )
}

// Manual add form
function ManualAddForm({ onAdd }) {
  const [form, setForm] = useState({ name: '', email: '', target_role: '', skills: '', education: '', linkedin: '', github: '' })
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  function submit() {
    if (!form.name || !form.email || !form.target_role) {
      toast.error('Name, email and target role are required.')
      return
    }
    onAdd({
      name: form.name, email: form.email,
      target_role: form.target_role,
      current_skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      education: form.education,
      linkedin: form.linkedin,
      github: form.github,
    })
    setForm({ name: '', email: '', target_role: '', skills: '', education: '', linkedin: '', github: '' })
  }

  const field = (label, key, placeholder, half = false) => (
    <div className={half ? '' : 'col-span-2'}>
      <label className="block text-xs text-gray-600 mb-1">{label}</label>
      <input value={form[key]} onChange={e => set(key, e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-200 placeholder-gray-700 focus:outline-none focus:border-indigo-500 transition-all"
      />
    </div>
  )

  return (
    <div className="glass-card p-5 mb-4">
      <h4 className="font-semibold text-sm mb-4 flex items-center gap-2"><Plus size={14} className="text-indigo-400" /> Add Candidate Manually</h4>
      <div className="grid grid-cols-2 gap-3">
        {field('Name *', 'name', 'Full name', true)}
        {field('Email *', 'email', 'email@example.com', true)}
        {field('Target Role *', 'target_role', 'e.g. Machine Learning Engineer', true)}
        {field('Current Skills', 'skills', 'Python, SQL, Java (comma-separated)', false)}
        {field('Education', 'education', 'e.g. B.Tech CS', true)}
        {field('LinkedIn', 'linkedin', 'https://linkedin.com/in/...', true)}
      </div>
      <button onClick={submit} className="btn-primary mt-4 text-sm py-2 flex items-center gap-1.5">
        <Plus size={13} /> Add Candidate
      </button>
    </div>
  )
}

export default function InstructorView() {
  const [candidates, setCandidates] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [csvText, setCsvText] = useState('')
  const [showCsvPaste, setShowCsvPaste] = useState(false)
  const fileRef = useRef(null)

  async function handleFileUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/parse-csv', { method: 'POST', body: formData })
      const data = await res.json()
      setCandidates(data.candidates)
      toast.success(`Loaded ${data.count} candidates from CSV`)
    } catch {
      toast.error('Failed to parse CSV')
    }
    e.target.value = ''
  }

  async function parseCsvText() {
    if (!csvText.trim()) return
    // Build a fake CSV from tab-separated data
    const lines = csvText.trim().split('\n').filter(Boolean)
    const parsed = lines.slice(1).map(line => {
      const cols = line.split('\t')
      return {
        name: cols[1]?.trim() || '',
        email: cols[2]?.trim() || '',
        target_role: cols[15]?.trim() || 'Software Developer',
        current_skills: (cols[8] || '').split(',').map(s => s.trim()).filter(Boolean),
        education: cols[4]?.trim() || '',
        linkedin: cols[6]?.trim() || '',
        github: cols[7]?.trim() || '',
        resume_url: cols[5]?.trim() || '',
      }
    }).filter(c => c.name && c.email)
    setCandidates(parsed)
    toast.success(`Parsed ${parsed.length} candidates`)
    setShowCsvPaste(false)
    setCsvText('')
  }

  function addManualCandidate(c) {
    setCandidates(prev => [...prev, c])
    toast.success(`Added ${c.name}`)
  }

  function removeCandidate(i) {
    setCandidates(prev => prev.filter((_, idx) => idx !== i))
  }

  async function analyzeAll() {
    if (candidates.length === 0) { toast.error('No candidates to analyze'); return }
    setLoading(true)
    setResults([])
    try {
      const res = await fetch('/api/batch-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidates),
      })
      const data = await res.json()
      setResults(data.results)
      toast.success(`Analyzed ${data.results.length} candidates!`)
    } catch (err) {
      toast.error('Batch analysis failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const filtered = results.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase()) ||
    r.target_role.toLowerCase().includes(search.toLowerCase())
  )

  const avgScore = results.filter(r => r.analysis).length
    ? Math.round(results.filter(r => r.analysis).reduce((s, r) => s + r.analysis.readiness_score, 0) / results.filter(r => r.analysis).length)
    : null

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-purple-900/40 border border-purple-700/40 rounded-full px-3 py-1 text-xs text-purple-300 mb-3">
          <Users size={11} /> Instructor Mode
        </div>
        <h2 className="text-3xl font-extrabold mb-2">Candidate Analysis</h2>
        <p className="text-gray-500 text-sm">Import your student roster and generate AI roadmaps for all of them at once.</p>
      </div>

      {/* Import options */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input ref={fileRef} type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
        <button onClick={() => fileRef.current?.click()} className="btn-ghost flex items-center gap-2 text-sm">
          <Upload size={14} /> Upload CSV
        </button>
        <button onClick={() => setShowCsvPaste(!showCsvPaste)} className="btn-ghost flex items-center gap-2 text-sm">
          <Upload size={14} /> Paste Form Responses
        </button>
        <button onClick={() => setShowAddForm(!showAddForm)} className="btn-ghost flex items-center gap-2 text-sm">
          <Plus size={14} /> Add Manually
        </button>
      </div>

      {/* CSV paste */}
      {showCsvPaste && (
        <div className="glass-card p-5 mb-4">
          <h4 className="font-semibold text-sm mb-3">Paste Google Form Responses (TSV format)</h4>
          <p className="text-xs text-gray-600 mb-3">Copy all rows from your Google Sheet and paste below. Expected columns: Timestamp, Name, Email, Phone, Degree, Resume, LinkedIn, GitHub, Skills, ..., Target Role</p>
          <textarea value={csvText} onChange={e => setCsvText(e.target.value)} rows={6}
            placeholder="Paste tab-separated data here..."
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 placeholder-gray-700 focus:outline-none focus:border-indigo-500 resize-none font-mono"
          />
          <button onClick={parseCsvText} className="btn-primary mt-2 text-sm py-2 flex items-center gap-1.5">
            <Sparkles size={13} /> Parse Responses
          </button>
        </div>
      )}

      {showAddForm && <ManualAddForm onAdd={addManualCandidate} />}

      {/* Candidate staging list */}
      {candidates.length > 0 && results.length === 0 && (
        <div className="glass-card p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold flex items-center gap-2">
              <Users size={14} className="text-indigo-400" /> {candidates.length} Candidates Ready
            </h4>
            <button onClick={analyzeAll} disabled={loading} className="btn-primary text-sm py-2 flex items-center gap-2">
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
              {loading ? 'Analyzing...' : 'Analyze All'}
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {candidates.map((c, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <span className="text-sm font-medium">{c.name}</span>
                  <span className="text-xs text-gray-600 ml-2">{c.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-indigo-400">{c.target_role}</span>
                  <button onClick={() => removeCandidate(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {loading && <p className="text-xs text-gray-600 mt-3 text-center">This may take a minute — analyzing {candidates.length} candidates with Claude...</p>}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-400">{results.length} analyzed</span>
              {avgScore !== null && (
                <span className="glass px-3 py-1 rounded-full">
                  Avg score: <span style={{ color: SCORE_COLOR(avgScore) }} className="font-bold">{avgScore}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search candidates..."
                  className="pl-8 pr-4 py-2 rounded-lg glass text-sm text-gray-300 placeholder-gray-600 focus:outline-none w-48 border border-white/10 focus:border-indigo-500"
                />
              </div>
              <button onClick={() => { setResults([]); setCandidates([]) }} className="btn-ghost text-sm py-2">Reset</button>
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((r, i) => <CandidateCard key={i} result={r} />)}
          </div>
        </>
      )}

      {candidates.length === 0 && results.length === 0 && (
        <div className="text-center py-20 text-gray-600">
          <Users size={40} className="mx-auto mb-4 text-gray-800" />
          <p className="text-lg font-medium text-gray-500 mb-1">No candidates yet</p>
          <p className="text-sm">Upload a CSV, paste form responses, or add candidates manually</p>
        </div>
      )}
    </div>
  )
}

