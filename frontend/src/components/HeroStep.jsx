import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, ArrowRight, TrendingUp, Zap, Target } from 'lucide-react'

const POPULAR = [
  'Machine Learning Engineer', 'Data Scientist', 'Full Stack Developer',
  'Software Developer', 'Cybersecurity Analyst', 'DevOps / Platform Engineer',
  'Data Engineer', 'NLP / LLM Engineer', 'Product Manager',
]

export default function HeroStep({ onRoleSelect }) {
  const [query, setQuery] = useState('')
  const [roles, setRoles] = useState([])
  const [filtered, setFiltered] = useState([])

  useEffect(() => {
    fetch('/api/roles').then(r => r.json()).then(d => {
      setRoles(d.roles)
      setFiltered(d.roles)
    })
  }, [])

  useEffect(() => {
    if (!query.trim()) { setFiltered(roles); return }
    setFiltered(roles.filter(r => r.toLowerCase().includes(query.toLowerCase())))
  }, [query, roles])

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-16">
      {/* Hero text */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 max-w-3xl"
      >
        <div className="inline-flex items-center gap-2 bg-indigo-900/40 border border-indigo-700/40 rounded-full px-4 py-1.5 text-sm text-indigo-300 mb-6">
          <Zap size={13} className="text-indigo-400" />
          AI-Powered Career Roadmap
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold mb-5 leading-tight">
          Find your path to
          <span className="gradient-text block">any tech role</span>
        </h1>

        <p className="text-xl text-gray-400 leading-relaxed">
          Select your target role, enter your current skills, and get a personalized
          roadmap with skill gaps, certifications, projects, and a readiness score.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-8 mb-10 text-sm text-gray-500"
      >
        {[['20+', 'Tech Roles'], ['AI-Powered', 'Analysis'], ['Instant', 'Roadmap']].map(([val, label]) => (
          <div key={label} className="text-center">
            <div className="text-lg font-bold text-indigo-400">{val}</div>
            <div>{label}</div>
          </div>
        ))}
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-xl mb-8"
      >
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search a target role..."
            className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:bg-white/8 transition-all text-lg"
          />
        </div>

        {query && filtered.length > 0 && (
          <div className="mt-2 glass-card overflow-hidden">
            {filtered.slice(0, 6).map(role => (
              <button
                key={role}
                onClick={() => onRoleSelect(role)}
                className="w-full text-left px-4 py-3 hover:bg-indigo-600/20 text-gray-200 hover:text-white flex items-center justify-between group transition-colors border-b border-white/5 last:border-0"
              >
                <span>{role}</span>
                <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 text-indigo-400 transition-opacity" />
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Popular roles */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-2xl"
      >
        <p className="text-center text-sm text-gray-600 mb-4 flex items-center justify-center gap-1.5">
          <TrendingUp size={13} /> Popular roles
        </p>
        <div className="flex flex-wrap gap-2.5 justify-center">
          {POPULAR.map((role, i) => (
            <motion.button
              key={role}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              onClick={() => onRoleSelect(role)}
              className="px-4 py-2 rounded-full glass text-sm text-gray-300 hover:text-white hover:border-indigo-500/50 hover:bg-indigo-900/30 transition-all duration-200 flex items-center gap-1.5 group"
            >
              <Target size={11} className="text-indigo-500 group-hover:text-indigo-400" />
              {role}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
