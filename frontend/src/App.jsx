import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import HeroStep from './components/HeroStep'
import SkillsStep from './components/SkillsStep'
import Dashboard from './components/Dashboard'
import InstructorView from './components/InstructorView'
import Chatbot from './components/Chatbot'
import { Map, Users } from 'lucide-react'

const fadeSlide = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -24 },
  transition: { duration: 0.35, ease: 'easeOut' },
}

export default function App() {
  const [mode, setMode] = useState('student') // 'student' | 'instructor'
  const [step, setStep] = useState(0) // 0=hero, 1=skills, 2=dashboard
  const [targetRole, setTargetRole] = useState('')
  const [profile, setProfile] = useState({ skills: [], yearsExp: 0, currentRole: '', education: '' })
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  function handleRoleSelect(role) {
    setTargetRole(role)
    setStep(1)
  }

  async function handleAnalyze(profileData) {
    setProfile(profileData)
    setLoading(true)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_role: targetRole,
          current_skills: profileData.skills,
          years_experience: profileData.yearsExp,
          current_role: profileData.currentRole,
          education: profileData.education,
        }),
      })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const data = await res.json()
      setAnalysis(data)
      setStep(2)
    } catch (err) {
      alert(`Analysis failed: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setStep(0)
    setTargetRole('')
    setProfile({ skills: [], yearsExp: 0, currentRole: '', education: '' })
    setAnalysis(null)
  }

  return (
    <div className="min-h-screen bg-[#0a0818] hero-glow">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0a0818]/80 backdrop-blur-md">
        <button onClick={reset} className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">R</div>
          <span className="font-bold text-lg tracking-tight gradient-text">RoleRoad AI</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setMode('student'); reset() }}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-all ${mode === 'student' ? 'bg-indigo-600/30 text-indigo-300' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Map size={14} /> Student
          </button>
          <button
            onClick={() => { setMode('instructor'); setStep(0) }}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-all ${mode === 'instructor' ? 'bg-purple-600/30 text-purple-300' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Users size={14} /> Instructor
          </button>
        </div>

        {step > 0 && mode === 'student' && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            {['Role', 'Skills', 'Roadmap'].map((label, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${i < step ? 'bg-indigo-600 text-white' : i === step ? 'bg-indigo-900 text-indigo-300 border border-indigo-500' : 'bg-white/5 text-gray-600'}`}>
                  {i + 1}
                </span>
                <span className={i <= step ? 'text-gray-300' : ''}>{label}</span>
                {i < 2 && <span className="text-gray-700 ml-1">›</span>}
              </span>
            ))}
          </div>
        )}
      </header>

      <main className="pt-20">
        <AnimatePresence mode="wait">
          {mode === 'instructor' ? (
            <motion.div key="instructor" {...fadeSlide}>
              <InstructorView />
            </motion.div>
          ) : step === 0 ? (
            <motion.div key="hero" {...fadeSlide}>
              <HeroStep onRoleSelect={handleRoleSelect} />
            </motion.div>
          ) : step === 1 ? (
            <motion.div key="skills" {...fadeSlide}>
              <SkillsStep
                targetRole={targetRole}
                onBack={() => setStep(0)}
                onAnalyze={handleAnalyze}
                loading={loading}
              />
            </motion.div>
          ) : (
            <motion.div key="dashboard" {...fadeSlide}>
              <Dashboard
                analysis={analysis}
                targetRole={targetRole}
                profile={profile}
                onReset={reset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {step === 2 && analysis && (
        <Chatbot targetRole={targetRole} analysis={analysis} />
      )}
    </div>
  )
}
