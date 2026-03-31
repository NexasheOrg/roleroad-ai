import { useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import Overview from './tabs/Overview'
import SkillGap from './tabs/SkillGap'
import ToolStack from './tabs/ToolStack'
import RoadmapView from './tabs/RoadmapView'
import Certifications from './tabs/Certifications'
import ProjectIdeas from './tabs/ProjectIdeas'
import InterviewPrep from './tabs/InterviewPrep'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'gap', label: 'Skill Gap' },
  { id: 'tools', label: 'Tool Stack' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'certs', label: 'Certifications' },
  { id: 'projects', label: 'Projects' },
  { id: 'interview', label: 'Interview Prep' },
]

export default function Dashboard({ analysis, targetRole, profile, onReset }) {
  const [tab, setTab] = useState('overview')

  const tabContent = {
    overview: <Overview analysis={analysis} targetRole={targetRole} />,
    gap: <SkillGap analysis={analysis} />,
    tools: <ToolStack analysis={analysis} />,
    roadmap: <RoadmapView analysis={analysis} />,
    certs: <Certifications analysis={analysis} />,
    projects: <ProjectIdeas analysis={analysis} />,
    interview: <InterviewPrep analysis={analysis} targetRole={targetRole} />,
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between mb-6"
      >
        <div>
          <p className="text-sm text-indigo-400 font-medium mb-1">Your Roadmap to</p>
          <h2 className="text-3xl font-extrabold">{targetRole}</h2>
          {profile.skills.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">Based on {profile.skills.length} skills you provided</p>
          )}
        </div>
        <button
          onClick={onReset}
          className="btn-ghost flex items-center gap-2 text-sm"
        >
          <RotateCcw size={14} /> New Analysis
        </button>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 mb-6 scrollbar-hide">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`tab-btn whitespace-nowrap ${tab === t.id ? 'active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {tabContent[tab]}
      </motion.div>
    </div>
  )
}
