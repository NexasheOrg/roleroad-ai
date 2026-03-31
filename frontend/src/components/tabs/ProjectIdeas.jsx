import { motion } from 'framer-motion'
import { Github, Clock, Star, Code2 } from 'lucide-react'

const DIFF_STYLE = {
  Beginner: 'text-green-400 bg-green-900/30 border-green-800/40',
  Intermediate: 'text-yellow-400 bg-yellow-900/30 border-yellow-800/40',
  Advanced: 'text-red-400 bg-red-900/30 border-red-800/40',
}

export default function ProjectIdeas({ analysis }) {
  const projects = analysis.project_ideas || []

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">{projects.length} project ideas to build your portfolio.</p>

      <div className="grid md:grid-cols-2 gap-4">
        {projects.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card p-5 flex flex-col gap-3 hover:border-indigo-500/20 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Code2 size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                <h4 className="font-semibold text-sm text-white leading-snug">{p.title}</h4>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded border whitespace-nowrap ${DIFF_STYLE[p.difficulty]}`}>
                {p.difficulty}
              </span>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">{p.description}</p>

            {p.wow_factor && (
              <div className="flex items-start gap-1.5 text-xs text-yellow-600 bg-yellow-900/20 border border-yellow-800/30 rounded-lg px-2.5 py-1.5">
                <Star size={11} className="text-yellow-500 mt-0.5 shrink-0" />
                <span>{p.wow_factor}</span>
              </div>
            )}

            <div>
              <p className="text-xs text-gray-600 mb-1.5">Skills practiced:</p>
              <div className="flex flex-wrap gap-1.5">
                {(p.skills_practiced || []).map((s, j) => (
                  <span key={j} className="text-xs bg-indigo-900/40 text-indigo-300 border border-indigo-800/40 px-2 py-0.5 rounded-full">{s}</span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-600 pt-1 border-t border-white/5">
              <span className="flex items-center gap-1"><Clock size={10} /> ~{p.estimated_weeks}w</span>
              {p.github_worthy && (
                <span className="flex items-center gap-1 text-gray-500"><Github size=  {10} /> GitHub-worthy</span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
