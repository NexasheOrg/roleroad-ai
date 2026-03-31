import { motion } from 'framer-motion'
import { Award, Clock, DollarSign, ExternalLink } from 'lucide-react'

const PRIORITY_STYLE = {
  High: 'bg-indigo-900/40 text-indigo-300 border-indigo-700/40',
  Medium: 'bg-blue-900/40 text-blue-300 border-blue-700/40',
  Low: 'bg-gray-800 text-gray-400 border-gray-700/40',
}

const DIFFICULTY_COLOR = {
  Beginner: 'text-green-400',
  Intermediate: 'text-yellow-400',
  Advanced: 'text-red-400',
}

export default function Certifications({ analysis }) {
  const certs = analysis.certifications || []
  const sorted = [...certs].sort((a, b) => {
    const order = { High: 0, Medium: 1, Low: 2 }
    return (order[a.priority] ?? 3) - (order[b.priority] ?? 3)
  })

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">{certs.length} certifications recommended for your path.</p>

      <div className="grid md:grid-cols-2 gap-4">
        {sorted.map((cert, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card p-5 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <Award size={18} className="text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-sm text-white leading-snug">{cert.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">{cert.provider}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded border whitespace-nowrap ${PRIORITY_STYLE[cert.priority]}`}>
                {cert.priority}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock size={11} /> {cert.duration_weeks}w
              </span>
              <span className="flex items-center gap-1">
                <DollarSign size={11} />
                {cert.cost_usd === 0 ? <span className="text-green-500">Free</span> : `$${cert.cost_usd}`}
              </span>
              <span className={DIFFICULTY_COLOR[cert.difficulty]}>{cert.difficulty}</span>
            </div>

            {cert.provider_hint && (
              <a
                href={`https://${cert.provider_hint}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-300 transition-colors w-fit"
              >
                <ExternalLink size={10} /> {cert.provider_hint}
              </a>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
