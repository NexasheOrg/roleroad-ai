import { motion } from 'framer-motion'
import { TrendingUp, Building2, DollarSign, Zap, CheckCircle2, AlertCircle } from 'lucide-react'

function ScoreRing({ score }) {
  const r = 56
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444'
  const label = score >= 80 ? 'Job-Ready' : score >= 60 ? 'Advanced' : score >= 40 ? 'Intermediate' : score >= 20 ? 'Novice' : 'Beginner'

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 140 140" className="score-ring -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <circle
            cx="70" cy="70" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold" style={{ color }}>{score}</span>
          <span className="text-xs text-gray-500">/ 100</span>
        </div>
      </div>
      <div className="mt-2 text-sm font-semibold" style={{ color }}>{label}</div>
      <div className="text-xs text-gray-600 mt-0.5">Readiness Score</div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub, color = 'text-indigo-400' }) {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
        <Icon size={13} className={color} /> {label}
      </div>
      <div className="text-lg font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-gray-600 mt-0.5">{sub}</div>}
    </div>
  )
}

export default function Overview({ analysis, targetRole }) {
  const {
    readiness_score, summary, estimated_months_to_ready,
    market_demand, salary_range, top_companies,
    strengths = [], quick_wins = [], skill_gaps = [],
  } = analysis

  const criticalGaps = skill_gaps.filter(g => g.impact === 'High').slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Score + summary */}
      <div className="glass-card p-6 flex flex-col md:flex-row items-center gap-8">
        <ScoreRing score={readiness_score} />
        <div className="flex-1">
          <h3 className="text-lg font-bold mb-2">Your Assessment</h3>
          <p className="text-gray-400 leading-relaxed text-sm">{summary}</p>

          <div className="flex flex-wrap gap-3 mt-4">
            <div className="glass rounded-lg px-3 py-1.5 text-sm">
              <span className="text-gray-500">Time to ready:</span>{' '}
              <span className="text-white font-medium">{estimated_months_to_ready} months</span>
            </div>
            <div className="glass rounded-lg px-3 py-1.5 text-sm">
              <span className="text-gray-500">Market:</span>{' '}
              <span className={`font-medium ${market_demand === 'High' ? 'text-green-400' : market_demand === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>
                {market_demand} Demand
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={DollarSign} label="Entry Salary" value={`$${(salary_range?.entry_usd || 0).toLocaleString()}`} sub="USD / year" color="text-green-400" />
        <StatCard icon={TrendingUp} label="Mid Salary" value={`$${(salary_range?.mid_usd || 0).toLocaleString()}`} sub="USD / year" color="text-blue-400" />
        <StatCard icon={DollarSign} label="Senior Salary" value={`$${(salary_range?.senior_usd || 0).toLocaleString()}`} sub="USD / year" color="text-purple-400" />
        <StatCard icon={TrendingUp} label="Market Demand" value={market_demand} sub={`${targetRole}`} color="text-indigo-400" />
      </div>

      {/* Two column: strengths + quick wins */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-400">
            <CheckCircle2 size={15} /> Your Strengths
          </h4>
          <ul className="space-y-2">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-green-500 mt-0.5">✓</span> {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-yellow-400">
            <Zap size={15} /> Quick Wins This Week
          </h4>
          <ul className="space-y-2">
            {quick_wins.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-yellow-500 mt-0.5">→</span> {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Critical gaps */}
      {criticalGaps.length > 0 && (
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-400">
            <AlertCircle size={15} /> Critical Gaps to Address First
          </h4>
          <div className="space-y-3">
            {criticalGaps.map((g, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="bg-red-900/40 text-red-400 border border-red-800/40 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap mt-0.5">{g.skill}</span>
                <span className="text-gray-400">{g.action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top companies */}
      {top_companies?.length > 0 && (
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Building2 size={15} className="text-indigo-400" /> Top Hiring Companies
          </h4>
          <div className="flex flex-wrap gap-2">
            {top_companies.map((c, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full glass text-sm text-gray-300">{c}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
