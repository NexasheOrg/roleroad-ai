import { CheckCircle2, Circle, Star } from 'lucide-react'

const PRIORITY_STYLE = {
  'Must Learn': 'bg-red-900/30 text-red-300 border-red-800/40',
  'Recommended': 'bg-yellow-900/30 text-yellow-300 border-yellow-800/40',
  'Nice to Have': 'bg-gray-800 text-gray-400 border-gray-700/40',
}

export default function ToolStack({ analysis }) {
  const tools = analysis.tool_stack || []
  const must = tools.filter(t => t.priority === 'Must Learn')
  const rec = tools.filter(t => t.priority === 'Recommended')
  const nice = tools.filter(t => t.priority === 'Nice to Have')

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500">
        {tools.filter(t => t.user_has).length} of {tools.length} tools you already know.
      </p>

      {[['Must Learn', must], ['Recommended', rec], ['Nice to Have', nice]].map(([label, list]) =>
        list.length > 0 ? (
          <div key={label} className="glass-card p-5">
            <h4 className={`font-semibold mb-4 flex items-center gap-2 text-sm`}>
              <span className={`px-2.5 py-0.5 rounded-full border text-xs ${PRIORITY_STYLE[label]}`}>{label}</span>
              <span className="text-gray-500 font-normal">({list.length} tools)</span>
            </h4>
            <div className="grid md:grid-cols-2 gap-3">
              {list.map((t, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 transition-all">
                  <div className="mt-0.5">
                    {t.user_has
                      ? <CheckCircle2 size={16} className="text-green-500" />
                      : <Circle size={16} className="text-gray-600" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-200">{t.name}</span>
                      {t.user_has && <span className="text-xs text-green-600">you have this</span>}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{t.purpose}</div>
                    <div className="text-xs text-indigo-600 mt-0.5">{t.category}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null
      )}
    </div>
  )
}
