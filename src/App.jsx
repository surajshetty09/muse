import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ApiKeyGate from './components/ApiKeyGate'
import Studio from './components/Studio'

const SESSION_KEY = 'muse_api_key'

export default function App() {
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(SESSION_KEY) || '')

  const handleKeySubmit = (key) => {
    sessionStorage.setItem(SESSION_KEY, key)
    setApiKey(key)
  }

  const handleKeyReset = () => {
    sessionStorage.removeItem(SESSION_KEY)
    setApiKey('')
  }

  return (
    <div className="w-full h-full">
      <AnimatePresence mode="wait">
        {!apiKey ? (
          <motion.div key="gate" className="w-full h-full"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
            <ApiKeyGate onSubmit={handleKeySubmit} />
          </motion.div>
        ) : (
          <motion.div key="studio" className="w-full h-full"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Studio apiKey={apiKey} onReset={handleKeyReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
