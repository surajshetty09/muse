import { useState, useRef, useCallback } from 'react'
import Anthropic from '@anthropic-ai/sdk'

const MODES = {
  Poem: {
    system: `You are a masterful poet. Craft vivid, emotionally resonant poems. Use rich imagery, rhythm, and carefully chosen words. Structure your poems thoughtfully — consider line breaks, stanza form, and white space as part of the art. Do not explain or add commentary; deliver only the poem itself.`,
    promptPrefix: 'Write a poem about',
    maxTokens: 600,
  },
  Haiku: {
    system: `You are a haiku master deeply versed in the traditions of Japanese poetry. Write pure, contemplative haiku: three lines of 5-7-5 syllables. Capture a fleeting moment, a sensory detail, or a feeling of nature. No titles, no explanations — just the haiku.`,
    promptPrefix: 'Write a haiku about',
    maxTokens: 100,
  },
  Story: {
    system: `You are a gifted short-story writer. Craft compelling micro-fiction (150–300 words) with vivid characters, a distinct setting, rising tension, and a satisfying or surprising ending. Show, don't tell. Make every word count.`,
    promptPrefix: 'Write a short story about',
    maxTokens: 800,
  },
  Song: {
    system: `You are a lyricist and composer. Write original song lyrics with verses, a chorus, and (optionally) a bridge. Include structural labels like [Verse 1], [Chorus], [Bridge]. Create a strong hook, a consistent rhyme scheme, and lyrics that flow naturally when sung. No explanations — just the lyrics.`,
    promptPrefix: 'Write song lyrics about',
    maxTokens: 700,
  },
  Metaphor: {
    system: `You are a creative philosopher and poet. Generate a single, profound extended metaphor that illuminates the given subject in a surprising and insightful way. Develop it fully — at least 3–5 sentences — revealing deeper meaning through vivid comparison. No preamble, no explanation after.`,
    promptPrefix: 'Create an extended metaphor for',
    maxTokens: 400,
  },
}

const STYLE_MODIFIERS = {
  Mysterious: 'with a mysterious, shadowy, and enigmatic tone — hint at hidden depths, things unsaid, the unknown',
  Romantic: 'with a deeply romantic and tender tone — aching longing, warmth, and heartfelt emotion',
  Epic: 'with an epic, grand, and heroic tone — sweeping scale, bold imagery, and dramatic energy',
  Humorous: 'with a witty, playful, and gently humorous tone — light, clever, and surprising',
  Melancholic: 'with a melancholic, bittersweet tone — quiet sorrow, nostalgia, and wistful beauty',
}

export function useMuseStream(apiKey) {
  const [output, setOutput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState('')
  const [inputTokens, setInputTokens] = useState(0)
  const [cacheHit, setCacheHit] = useState(false)
  const abortRef = useRef(null)

  const generate = useCallback(async (topic, mode, style) => {
    if (!topic.trim()) return

    setOutput('')
    setError('')
    setIsStreaming(true)
    setInputTokens(0)
    setCacheHit(false)

    const modeConfig = MODES[mode]
    const styleModifier = STYLE_MODIFIERS[style]
    const userPrompt = `${modeConfig.promptPrefix}: "${topic.trim()}" — ${styleModifier}.`

    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const stream = client.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: modeConfig.maxTokens,
        system: [
          {
            type: 'text',
            text: modeConfig.system,
            cache_control: { type: 'ephemeral' },
          },
        ],
        messages: [{ role: 'user', content: userPrompt }],
      })

      let accumulated = ''

      for await (const chunk of stream) {
        if (controller.signal.aborted) break

        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          accumulated += chunk.delta.text
          setOutput(accumulated)
        }

        if (chunk.type === 'message_start' && chunk.message?.usage) {
          const usage = chunk.message.usage
          setInputTokens(usage.input_tokens || 0)
          if ((usage.cache_read_input_tokens || 0) > 0) {
            setCacheHit(true)
          }
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const msg = err?.error?.error?.message || err?.message || 'Generation failed'
        setError(msg)
      }
    } finally {
      setIsStreaming(false)
    }
  }, [apiKey])

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return { output, isStreaming, error, inputTokens, cacheHit, generate, stop }
}
