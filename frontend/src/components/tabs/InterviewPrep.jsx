import { useState } from 'react'
import { motion } from 'framer-motion'
import { HelpCircle, BookOpen, AlertTriangle, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react'

function AccordionQ({ question, i }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="border border-white/5 rounded-xl overflow-hidden cursor-pointer hover:border-indigo-500/20 transition-all"
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-center justify-between p-4 gap-3">
        <div className="flex items-start gap-3">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-900/40 rounded-md px-1.5 py-0.5 mt-0.5">Q{i + 1}</span>
          <span className="text-sm text-gray-200">{question}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-gray-500 shrink-0" /> : <ChevronDown size={14} className="text-gray-500 shrink-0" />}
      </div>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-4 pb-4 border-t border-white/5"
        >
          <p className="text-xs text-gray-500 mt-3 italic">
            Tip: Structure your answer using STAR (Situation, Task, Action, Result) for behavioral questions, or step through your technical reasoning clearly.
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default function InterviewPrep({ analysis, targetRole }) {
  const prep = analysis.interview_prep || {}
  const questions = prep.common_questions || []
  const topics = prep.technical_topics || []
  const tips = prep.behavioral_tips || []
  const redFlags = prep.red_flags_to_avoid || []

  return (
    <div className="space-y-5">
      <div className="glass-card p-5">
        <h4 className="font-semibold mb-4 flex items-center gap-2">
          <HelpCircle size={15} className="text-indigo-400" /> Common Interview Questions
        </h4>
        <div className="space-y-2">
          {questions.map((q, i) => <AccordionQ key={i} question={q} i={i} />)}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-cyan-400">
            <BookOpen size={15} /> Technical Topics to Master
          </h4>
          <ul className="space-y-2">
            {topics.map((t, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-yellow-400">
            <Lightbulb size={15} /> Behavioral Tips
          </h4>
          <ul className="space-y-2">
            {tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-yellow-600 mt-1">→</span> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {redFlags.length > 0 && (
        <div className="glass-card p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-400">
            <AlertTriangle size={15} /> Red Flags to Avoid
          </h4>
          <ul className="space-y-2">
            {redFlags.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-red-600 mt-1">✕</span> {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
