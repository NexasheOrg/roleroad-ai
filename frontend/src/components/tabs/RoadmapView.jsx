import { motion } from 'framer-motion'
import { Clock, Target, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

const PHASE_COLORS = [
  'border-indigo-500 bg-indigo-500',
  'border-blue-500 bg-blue-500',
  'border-purple-500 bg-purple-500',
  'border-cyan-500 bg-cyan-500',
  'border-pink-500 bg-pink-500',
  'border-green-500 bg-green-500',
]

export default function RoadmapView({ analysis }) {
  const phases = analysis.roadmap_phases || []
  const [expanded, setExpanded] = useState(0)

  const totalWeeks = phases.reduce((s, p) => s + (p.duration_weeks || 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1.5"><Clock size={13} /> {totalWeeks} total weeks</span>
        <span>·</span>
        <span>{phases.length} phases</span>
      </div>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[22px] top-6 bottom-6 w-px bg-gradient-to-b from-indigo-600 via-purple-600 to-transparent" />

        <div className="space-y-4">
          {phases.map((phase, i) => {
            const color = PHASE_COLORS[i % PHASE_COLORS.length]
            const open = expanded === i

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative pl-14"
              >
                {/* Phase dot */}
                <div className={`absolute left-0 top-4 w-[46px] h-[46px] rounded-full border-2 ${color} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                  {phase.phase}
                </div>

                <div
                  className={`glass-card cursor-pointer transition-all duration-200 ${open ? 'border-indigo-500/30' : 'hover:border-white/15'}`}
                  onClick={() => setExpanded(open ? -1 : i)}
                >
                  <div className="p-4 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-white">{phase.title}</h4>
                        <span className="text-xs glass px-2 py-0.5 rounded-full text-gray-400">
                          {phase.duration_weeks}w
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{phase.focus}</p>
                    </div>
                    {open ? <ChevronUp size={16} className="text-gray-500 mt-1" /> : <ChevronDown size={16} className="text-gray-500 mt-1" />}
                  </div>

                  {open && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="px-4 pb-4 space-y-4 border-t border-white/5 pt-4"
                    >
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-xs font-medium text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <Target size={11} /> Goals
                          </h5>
                          <ul className="space-y-1">
                            {(phase.goals || []).map((g, j) => (
                              <li key={j} className="text-sm text-gray-400 flex items-start gap-1.5">
                                <span className="text-indigo-600 mt-1">•</span> {g}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h5 className="text-xs font-medium text-purple-400 uppercase tracking-wider mb-2">Skills to Learn</h5>
                          <div className="flex flex-wrap gap-1.5">
                            {(phase.skills_to_learn || []).map((s, j) => (
                              <span key={j} className="text-xs bg-purple-900/30 text-purple-300 border border-purple-800/40 px-2 py-0.5 rounded-full">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {(phase.milestones || []).length > 0 && (
                        <div>
                          <h5 className="text-xs font-medium text-green-400 uppercase tracking-wider mb-2">Milestones</h5>
                          <ul className="space-y-1">
                            {phase.milestones.map((m, j) => (
                              <li key={j} className="text-sm text-gray-400 flex items-start gap-1.5">
                                <span className="text-green-600 mt-0.5">✓</span> {m}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(phase.resources || []).length > 0 && (
                        <div>
                          <h5 className="text-xs font-medium text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <BookOpen size={11} /> Resources
                          </h5>
                          <ul className="space-y-1">
                            {phase.resources.map((r, j) => (
                              <li key={j} className="text-sm text-cyan-700 flex items-start gap-1.5">
                                <span className="text-cyan-800 mt-0.5">→</span> {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
