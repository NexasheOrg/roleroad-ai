import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Plus, Sparkles, ChevronLeft, Loader2, Upload, User } from 'lucide-react'
import toast from 'react-hot-toast'

const SKILL_SUGGESTIONS = {
  'Machine Learning Engineer': ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'NumPy', 'Pandas', 'SQL', 'Docker', 'Git'],
  'Data Scientist': ['Python', 'R', 'SQL', 'Pandas', 'Matplotlib', 'Seaborn', 'Jupyter', 'Statistics'],
  'Full Stack Developer': ['JavaScript', 'React', 'Node.js', 'CSS', 'HTML', 'SQL', 'Git', 'REST APIs'],
  'Software Developer': ['Java', 'Python', 'JavaScript', 'SQL', 'Git', 'OOP', 'Data Structures'],
  'Cybersecurity Analyst': ['Networking', 'Linux', 'Wireshark', 'Python', 'SQL', 'SIEM', 'Firewalls'],
  'Data Engineer': ['Python', 'SQL', 'Apache Spark', 'Airflow', 'AWS', 'Kafka', 'dbt'],
  'DevOps / Platform Engineer': ['Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Linux', 'AWS', 'Python'],
}

export default function SkillsStep({ targetRole, onBack, onAnalyze, loading }) {
  const [skills, setSkills] = useState([])
  const [input, setInput] = useState('')
  const [yearsExp, setYearsExp] = useState(0)
  const [currentRole, setCurrentRole] = useState('')
  const [education, setEducation] = useState('')
  const [resumeText, setResumeText] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [showResume, setShowResume] = useState(false)

  const suggestions = SKILL_SUGGESTIONS[targetRole] || []
  const unusedSuggestions = suggestions.filter(s => !skills.includes(s))

  function addSkill(skill) {
    const s = skill.trim()
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s])
  }

  function handleKeyDown(e) {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault()
      addSkill(input)
      setInput('')
    }
  }

  function removeSkill(s) {
    setSkills(prev => prev.filter(x => x !== s))
  }

  async function extractFromResume() {
    if (!resumeText.trim()) return
    setExtracting(true)
    try {
      const res = await fetch('/api/extract-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: resumeText }),
      })
      const data = await res.json()
      const newSkills = data.skills.filter(s => !skills.includes(s))
      setSkills(prev => [...prev, ...newSkills])
      toast.success(`Extracted ${newSkills.length} skills from your resume!`)
      setShowResume(false)
    } catch {
      toast.error('Failed to extract skills. Try manually.')
    } finally {
      setExtracting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-8 transition-colors"
      >
        <ChevronLeft size={15} /> Back to roles
      </motion.button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <div className="text-sm text-indigo-400 font-medium mb-1">Target Role</div>
          <h2 className="text-3xl font-bold">{targetRole}</h2>
          <p className="text-gray-500 mt-2">Tell us about your current skills and background so we can measure your gap accurately.</p>
        </div>

        {/* Resume import */}
        <div className="mb-6">
          <button
            onClick={() => setShowResume(!showResume)}
            className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <Upload size={14} />
            {showResume ? 'Hide resume import' : 'Auto-extract skills from resume'}
          </button>

          {showResume && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3"
            >
              <textarea
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                rows={6}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-sm resize-none"
              />
              <button
                onClick={extractFromResume}
                disabled={extracting || !resumeText.trim()}
                className="btn-primary mt-2 text-sm py-2 flex items-center gap-2"
              >
                {extracting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                {extracting ? 'Extracting...' : 'Extract Skills'}
              </button>
            </motion.div>
          )}
        </div>

        {/* Skills input */}
        <div className="glass-card p-5 mb-5">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Current Skills <span className="text-gray-600">(press Enter or comma to add)</span>
          </label>

          <div className="flex flex-wrap gap-2 mb-3 min-h-[40px]">
            {skills.map(s => (
              <span key={s} className="skill-chip flex items-center gap-1">
                {s}
                <button onClick={() => removeSkill(s)} className="ml-0.5 hover:text-red-400 transition-colors">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a skill and press Enter..."
            className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-all text-sm"
          />

          {unusedSuggestions.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-gray-600 mb-2">Common for {targetRole}:</p>
              <div className="flex flex-wrap gap-1.5">
                {unusedSuggestions.map(s => (
                  <button
                    key={s}
                    onClick={() => addSkill(s)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-dashed border-gray-700 text-gray-500 hover:border-indigo-500 hover:text-indigo-400 transition-all"
                  >
                    <Plus size={10} /> {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile fields */}
        <div className="glass-card p-5 mb-6">
          <div className="flex items-center gap-2 mb-4 text-sm font-medium text-gray-300">
            <User size={14} className="text-indigo-400" /> Background (optional but improves accuracy)
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Years of Experience</label>
              <select
                value={yearsExp}
                onChange={e => setYearsExp(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-indigo-500 text-sm"
              >
                {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                  <option key={n} value={n} className="bg-gray-900">{n === 0 ? 'No experience' : `${n}+ years`}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Education</label>
              <input
                value={education}
                onChange={e => setEducation(e.target.value)}
                placeholder="e.g. B.Tech CS, Bootcamp..."
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1.5">Current / Previous Role</label>
              <input
                value={currentRole}
                onChange={e => setCurrentRole(e.target.value)}
                placeholder="e.g. Student, Junior Developer, Intern..."
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>
          </div>
        </div>

        <button
          onClick={() => onAnalyze({ skills, yearsExp, currentRole, education })}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Analyzing your profile...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Generate My Roadmap
            </>
          )}
        </button>
        {loading && (
          <p className="text-center text-xs text-gray-600 mt-3">This takes ~15 seconds — Claude is building your personalized roadmap</p>
        )}
      </motion.div>
    </div>
  )
}
