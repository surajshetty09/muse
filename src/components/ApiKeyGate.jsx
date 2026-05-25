import { useState } from 'react'
import { motion } from 'framer-motion'

export default function ApiKeyGate({ onSubmit }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = key.trim()
    if (!trimmed.startsWith('sk-ant-')) {
      setError('Key should start with sk-ant-')
      return
    }
    setError('')
    onSubmit(trimmed)
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#080810] relative overflow-hidden">
      {/* background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-violet-600/10 blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full bg-pink-500/8 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-900/15 blur-[160px]" />
      </div>

      {/* grid overlay */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(139,92,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md px-6"
      >
        {/* logo / title */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 border border-violet-500/20 mb-6"
          >
            <span className="text-3xl">✦</span>
          </motion.div>

          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
            Muse
          </h1>
          <p className="text-sm text-white/40 tracking-wide">
            AI-Powered Creative Studio
          </p>
        </div>

        {/* key form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs tracking-[0.15em] text-white/30 uppercase mb-2">
              Anthropic API Key
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => { setKey(e.target.value); setError('') }}
              placeholder="sk-ant-api03-..."
              autoFocus
              className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 font-mono-custom text-sm focus:outline-none focus:border-violet-500/60 focus:bg-white/8 transition-all"
            />
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 text-xs text-pink-400"
              >
                {error}
              </motion.p>
            )}
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            disabled={!key.trim()}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold text-sm tracking-wider uppercase disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_40px_rgba(139,92,246,0.4)] transition-all"
          >
            Enter Studio →
          </motion.button>
        </form>

        <p className="mt-6 text-center text-[11px] text-white/20 leading-relaxed">
          Your key is stored in session memory only — never sent anywhere except directly to Anthropic.
        </p>

        {/* feature hints */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 grid grid-cols-3 gap-4 text-center"
        >
          {[
            { icon: '✦', label: 'Poem' },
            { icon: '◈', label: 'Story' },
            { icon: '♬', label: 'Song' },
          ].map(f => (
            <div key={f.label} className="py-3 rounded-xl bg-white/3 border border-white/5">
              <div className="text-violet-400/50 text-lg mb-1">{f.icon}</div>
              <div className="text-[10px] tracking-widest text-white/20 uppercase">{f.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
