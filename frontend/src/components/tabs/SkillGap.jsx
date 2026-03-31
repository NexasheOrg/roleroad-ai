import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'

const IMPORTANCE_COLOR = {
  Critical: 'text-red-400 bg-red-900/30 border-red-800/40',
  High: 'text-orange-400 bg-orange-900/30 border-orange-800/40',
  Medium: 'text-yellow-400 bg-yellow-900/30 border-yellow-800/40',
}

const CATEGORY_COLORS = {
  'Programming': 'bg-blue-900/40 text-blue-300',
  'ML/AI': 'bg-purple-900/40 text-purple-300',
  'Data': 'bg-cyan-900/40 text-cyan-300',
  'Cloud': 'bg-sky-900/40 text-sky-300',
  'DevOps': 'bg-orange-900/40 text-orange-300',
  'Security': 'bg-red-900/40 text-red-300',
  'Tools': 'bg-gray-800 text-gray-300',
  'Soft Skills': 'bg-pink-900/40 text-pink-300',
}

export default function SkillGap({ analysis }) {
  const skills = analysis.required_skills || []
  const have = skills.filter(s => s.user_has)
  const missing = skills.filter(s => !s.user_has)
  const critical = missing.filter(s => s.importance === 'Critical')
  const high = missing.filter(s => s.importance === 'High')
  const medium = missing.filter(s => s.importance === 'Medium')

  const pct = skills.length ? Math.round((have.length / skills.length) * 100) : 0

  return (
    <div className="space-y-5">
      {/* Summary bar */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400">Skill Coverage</span>
          <span className="text-lg font-bold">{have.length} <span className="text-gray-600 font-normal">/ {skills.length} skills</span></span>
        </div>
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${pct}%`,
              background: pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444'
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-1.5">
          <span>{pct}% coverage</span>
          <span>{missing.length} to learn</span>
        </div>
      </div>

      {/* Skills I have */}
      {have.length > 0 && (
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-400">
            <CheckCircle2 size={15} /> Skills You Have ({have.length})
          </h4>
          <div className="space-y-2">
            {have.map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={14} className="text-green-500" />
                  <span className="text-sm text-gray-200">{s.name}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${CATEGORY_COLORS[s.category] || 'bg-gray-800 text-gray-400'}`}>{s.category}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded border ${IMPORTANCE_COLOR[s.importance]}`}>{s.importance}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Critical missing */}
      {critical.length > 0 && (
        <SkillGroup label="Critical Missing Skills" skills={critical} icon={XCircle} iconColor="text-red-400" />
      )}
      {high.length > 0 && (
        <SkillGroup label="High Priority to Learn" skills={high} icon={AlertCircle} iconColor="text-orange-400" />
      )}
      {medium.length > 0 && (
        <SkillGroup label="Medium Priority" skills={medium} icon={AlertCircle} iconColor="text-yellow-400" />
      )}
    </div>
  )
}

function SkillGroup({ label, skills, icon: Icon, iconColor }) {
  return (
    <div className="glass-card p-5">
      <h4 className={`font-semibold mb-3 flex items-center gap-2 ${iconColor}`}>
        <Icon size={15} /> {label} ({skills.length})
      </h4>
      <div className="space-y-3">
        {skills.map((s, i) => (
          <div key={i} className="flex items-start justify-between gap-3 py-2 border-b border-white/5 last:border-0">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-200">{s.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${CATEGORY_COLORS[s.category] || 'bg-gray-800 text-gray-400'}`}>{s.category}</span>
              </div>
              <div className="text-xs text-gray-600 mt-1">
                Need: {s.proficiency_needed} level · ~{s.learn_time_weeks}w to learn
              </div>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded border ${IMPORTANCE_COLOR[s.importance]} whitespace-nowrap`}>
              {s.importance}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
