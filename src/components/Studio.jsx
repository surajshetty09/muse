import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMuseStream } from '../hooks/useMuseStream'

const MODES = ['Poem', 'Haiku', 'Story', 'Song', 'Metaphor']
const STYLES = ['Mysterious', 'Romantic', 'Epic', 'Humorous', 'Melancholic']

const MODE_ICONS = { Poem: '✦', Haiku: '◎', Story: '◈', Song: '♬', Metaphor: '∿' }
const STYLE_COLORS = {
  Mysterious: 'from-violet-500 to-indigo-600',
  Romantic: 'from-pink-500 to-rose-600',
  Epic: 'from-amber-500 to-orange-600',
  Humorous: 'from-emerald-500 to-teal-600',
  Melancholic: 'from-blue-500 to-cyan-600',
}
const STYLE_GLOW = {
  Mysterious: 'rgba(139,92,246,0.35)',
  Romantic: 'rgba(236,72,153,0.35)',
  Epic: 'rgba(245,158,11,0.35)',
  Humorous: 'rgba(16,185,129,0.35)',
  Melancholic: 'rgba(59,130,246,0.35)',
}

export default function Studio({ apiKey, onReset }) {
  const [mode, setMode] = useState('Poem')
  const [style, setStyle] = useState('Mysterious')
  const [topic, setTopic] = useState('')
  const { output, isStreaming, error, cacheHit, generate, stop } = useMuseStream(apiKey)
  const textareaRef = useRef(null)

  const handleGenerate = () => {
    if (topic.trim()) generate(topic, mode, style)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate()
  }

  const handleCopy = () => {
    if (output) navigator.clipboard.writeText(output)
  }

  const glowColor = STYLE_GLOW[style]

  return (
    <div className="w-full h-full flex flex-col bg-[#080810] overflow-hidden">
      {/* top nav */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <span className="text-violet-400 text-lg">✦</span>
          <span className="font-bold text-white tracking-tight">Muse</span>
          <span className="text-xs text-white/20 tracking-widest ml-1 uppercase">Creative Studio</span>
        </div>
        <button
          onClick={onReset}
          className="text-[11px] text-white/25 hover:text-white/50 tracking-widest uppercase transition-colors"
        >
          Reset Key
        </button>
      </div>

      {/* main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* left sidebar: controls */}
        <div className="w-64 flex-shrink-0 border-r border-white/5 p-5 flex flex-col gap-6 overflow-y-auto scrollbar-thin">

          {/* mode selector */}
          <div>
            <div className="text-[10px] tracking-[0.2em] text-white/25 uppercase mb-3">Format</div>
            <div className="space-y-1.5">
              {MODES.map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    mode === m
                      ? 'bg-white/10 text-white'
                      : 'text-white/35 hover:text-white/60 hover:bg-white/5'
                  }`}
                >
                  <span className={`text-base ${mode === m ? 'text-violet-400' : 'text-white/20'}`}>
                    {MODE_ICONS[m]}
                  </span>
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* style selector */}
          <div>
            <div className="text-[10px] tracking-[0.2em] text-white/25 uppercase mb-3">Tone</div>
            <div className="space-y-1.5">
              {STYLES.map(s => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    style === s
                      ? `bg-gradient-to-r ${STYLE_COLORS[s]} text-white`
                      : 'text-white/35 hover:text-white/60 hover:bg-white/5'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* cache indicator */}
          <AnimatePresence>
            {cacheHit && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-[10px] text-emerald-400/60 tracking-widest uppercase flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/60 inline-block" />
                Cache hit
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* right: input + output */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* input area */}
          <div className="px-8 py-6 border-b border-white/5">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={getPlaceholder(mode)}
                rows={3}
                className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/8 text-white placeholder-white/20 text-sm resize-none focus:outline-none focus:border-violet-500/40 transition-all scrollbar-thin"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-[11px] text-white/20">⌘ + Enter to generate</span>
                <div className="flex items-center gap-2">
                  {isStreaming && (
                    <button
                      onClick={stop}
                      className="px-3.5 py-1.5 rounded-lg border border-white/15 text-white/50 text-xs hover:border-white/30 hover:text-white/70 transition-all"
                    >
                      Stop
                    </button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleGenerate}
                    disabled={isStreaming || !topic.trim()}
                    className={`px-5 py-1.5 rounded-lg bg-gradient-to-r ${STYLE_COLORS[style]} text-white text-sm font-semibold tracking-wide disabled:opacity-30 disabled:cursor-not-allowed transition-all`}
                    style={{ boxShadow: !isStreaming && topic.trim() ? `0 0 20px ${glowColor}` : 'none' }}
                  >
                    {isStreaming ? 'Writing…' : 'Generate'}
                  </motion.button>
                </div>
              </div>
            </div>
          </div>

          {/* output area */}
          <div className="flex-1 overflow-y-auto scrollbar-thin px-8 py-6">
            <AnimatePresence mode="wait">
              {error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
                >
                  {error}
                </motion.div>
              ) : output ? (
                <motion.div
                  key="output"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] tracking-[0.2em] text-white/25 uppercase">{mode} · {style}</span>
                    </div>
                    {!isStreaming && output && (
                      <button
                        onClick={handleCopy}
                        className="text-[11px] text-white/25 hover:text-violet-400 tracking-widest uppercase transition-colors"
                      >
                        Copy
                      </button>
                    )}
                  </div>

                  <div className="font-mono-custom text-[15px] leading-8 text-white/85 whitespace-pre-wrap">
                    {output}
                    {isStreaming && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity }}
                        className="inline-block w-0.5 h-4 bg-violet-400 ml-0.5 align-middle"
                      />
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center py-20"
                >
                  <div className="text-5xl text-white/5 mb-4">
                    {MODE_ICONS[mode]}
                  </div>
                  <p className="text-white/15 text-sm">
                    Enter a topic above and click Generate
                  </p>
                  <p className="text-white/8 text-xs mt-1 tracking-widest uppercase">
                    {mode} · {style}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ambient glow follows style */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 70% 50%, ${glowColor.replace('0.35', '0.06')}, transparent)`,
          transition: 'background 0.8s ease',
        }}
      />
    </div>
  )
}

function getPlaceholder(mode) {
  const map = {
    Poem: 'What is your poem about? (e.g. the last day of summer)',
    Haiku: 'A moment or scene... (e.g. rain on a tin roof)',
    Story: 'A premise or character... (e.g. a lighthouse keeper who hears voices)',
    Song: 'A theme or feeling... (e.g. leaving home for the first time)',
    Metaphor: 'Something to describe... (e.g. grief, time, ambition)',
  }
  return map[mode] || 'Enter a topic…'
}
