/**
 * AgriSaarthi AI — Floating Chat Assistant
 * Features: Text chat with diagnosis context, voice input (Web Speech API),
 * voice output (SpeechSynthesis), bilingual EN/TE support.
 */
import { useState, useRef, useEffect, useCallback } from 'react'

// ── Suggested quick-questions ────────────────────────────────────────────────
const QUICK_QUESTIONS = {
  en: [
    'Why is this disease happening?',
    'What if I skip treatment today?',
    'Is the weather safe to spray now?',
    'How can I prevent this next season?',
  ],
  te: [
    'ఈ వ్యాధి ఎందుకు వస్తోంది?',
    'నేను మందులు వేయకపోతే ఏమవుతుంది?',
    'ఇప్పుడు మందులు పిచికారీకి వాతావరణం అనుకూలంగా ఉందా?',
    'వచ్చే సీజన్‌లో ఇది రాకుండా ఎలా నిరోధించాలి?',
  ],
}

// ── Voice synthesis helper ────────────────────────────────────────────────────
function speakText(text, lang) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang === 'te' ? 'te-IN' : 'en-IN'
  utterance.rate = 0.95
  utterance.pitch = 1
  window.speechSynthesis.speak(utterance)
}

// ── Typing Dots indicator ─────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="chat-typing-dots" aria-label="Assistant is thinking">
      <span /><span /><span />
    </div>
  )
}

// ── Single chat message bubble ─────────────────────────────────────────────────
function ChatBubble({ msg, lang }) {
  const isUser = msg.role === 'user'
  const [speaking, setSpeaking] = useState(false)

  function handleSpeak() {
    if (speaking) {
      window.speechSynthesis?.cancel()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    const utterance = new SpeechSynthesisUtterance(msg.text)
    utterance.lang = lang === 'te' ? 'te-IN' : 'en-IN'
    utterance.rate = 0.95
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis?.cancel()
    window.speechSynthesis?.speak(utterance)
  }

  return (
    <div className={`chat-bubble-row ${isUser ? 'user-row' : 'ai-row'}`}>
      {!isUser && (
        <span className="chat-avatar ai-avatar" aria-hidden="true">🌿</span>
      )}
      <div className={`chat-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
        <p className="bubble-text">{msg.text}</p>
        {!isUser && window.speechSynthesis && (
          <button
            type="button"
            className={`speak-btn ${speaking ? 'speaking' : ''}`}
            onClick={handleSpeak}
            aria-label={speaking ? 'Stop speaking' : 'Read response aloud'}
            title={speaking ? 'Stop' : 'Read aloud'}
          >
            {speaking ? '⏹' : '🔊'}
          </button>
        )}
      </div>
      {isUser && (
        <span className="chat-avatar user-avatar" aria-hidden="true">👤</span>
      )}
    </div>
  )
}

// ── Main Chat Assistant component ─────────────────────────────────────────────
export default function ChatAssistant({ result, lang, crop, locationName }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])  // { role: 'user'|'ai', text: string }
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [listening, setListening] = useState(false)
  const [hasSpeechSupport, setHasSpeechSupport] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  // Check for speech API support on mount
  useEffect(() => {
    setHasSpeechSupport(
      !!(window.SpeechRecognition || window.webkitSpeechRecognition)
    )
  }, [])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [isOpen])

  // Stop listening if panel closes
  useEffect(() => {
    if (!isOpen && listening) {
      stopListening()
    }
  }, [isOpen])

  // Build diagnosis context for API
  const buildContext = useCallback(() => {
    if (!result?.diagnosis) return {}
    return {
      crop: result.diagnosis.plantType || result.diagnosis.detectedCrop || crop || '',
      category: result.diagnosis.category || 'Crop',
      disease: result.diagnosis.name || '',
      severity: result.diagnosis.severityLevel || '',
      confidence: result.diagnosis.confidencePercent
        ? `${result.diagnosis.confidencePercent}%`
        : '',
      healthStatus: result.diagnosis.healthStatus || '',
      location: locationName || result?.locationName || '',
      weatherRisk: result.risks?.weatherRisk || '',
      weatherRiskReason: result.risks?.weatherRiskReason || '',
      safeWindow: result.weatherWindow?.safeWindow || '',
      notes: result.diagnosis.notes || '',
    }
  }, [result, crop, locationName])

  // Build Gemini history format from messages
  function buildHistory(msgs) {
    const history = []
    for (const m of msgs) {
      history.push({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      })
    }
    return history
  }

  // ── Send message ──────────────────────────────────────────────────────────
  async function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    setError(null)
    setInput('')

    const userMsg = { role: 'user', text: trimmed }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: buildHistory(messages), // history before this message
          context: buildContext(),
          lang,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Assistant unavailable. Please try again.')
      }

      const aiMsg = { role: 'ai', text: data.reply }
      setMessages((prev) => [...prev, aiMsg])
    } catch (err) {
      setError(
        lang === 'te'
          ? 'అసిస్టెంట్ అందుబాటులో లేదు. దయచేసి మళ్లీ ప్రయత్నించండి.'
          : err.message || 'Assistant unavailable. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendMessage(input)
  }

  function handleQuickQuestion(q) {
    sendMessage(q)
  }

  // ── Voice input ───────────────────────────────────────────────────────────
  function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.lang = lang === 'te' ? 'te-IN' : 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    recognition.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript || ''
      if (transcript) {
        setInput(transcript)
        // Auto-send after short delay so user can see what was captured
        setTimeout(() => sendMessage(transcript), 400)
      }
      setListening(false)
    }

    try {
      recognition.start()
    } catch {
      setListening(false)
    }
  }

  function stopListening() {
    recognitionRef.current?.stop()
    setListening(false)
  }

  function toggleListening() {
    if (listening) {
      stopListening()
    } else {
      startListening()
    }
  }

  // ── Clear conversation ────────────────────────────────────────────────────
  function clearChat() {
    setMessages([])
    setError(null)
    window.speechSynthesis?.cancel()
  }

  const hasResult = !!(result?.diagnosis)
  const suggestions = QUICK_QUESTIONS[lang] || QUICK_QUESTIONS.en
  const showSuggestions = messages.length === 0 && hasResult

  const placeholderText = lang === 'te'
    ? 'మీ ప్రశ్న టైప్ చేయండి…'
    : 'Ask about your diagnosis or crop…'

  return (
    <>
      {/* ── Floating trigger button ───────────────────────────────────────── */}
      <button
        type="button"
        className={`chat-fab ${isOpen ? 'chat-fab-open' : ''} ${hasResult ? 'chat-fab-has-context' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI crop assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        )}
        {hasResult && !isOpen && <span className="chat-fab-dot" aria-hidden="true" />}
      </button>

      {/* ── Chat Panel ───────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          className="chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label="AgriSaarthi AI chat assistant"
        >
          {/* Header */}
          <div className="chat-panel-header">
            <div className="chat-header-left">
              <span className="chat-header-icon" aria-hidden="true">🌿</span>
              <div>
                <span className="chat-header-title">
                  {lang === 'te' ? 'అగ్రిసారథి AI సహాయకుడు' : 'AgriSaarthi AI Assistant'}
                </span>
                <span className="chat-header-status">
                  {hasResult
                    ? (lang === 'te' ? '● మీ పంట సందర్భం లోడ్ అయింది' : '● Diagnosis context loaded')
                    : (lang === 'te' ? '● సాధారణ వ్యవసాయ సహాయం' : '● General crop advisory mode')}
                </span>
              </div>
            </div>
            <div className="chat-header-actions">
              {messages.length > 0 && (
                <button
                  type="button"
                  className="chat-clear-btn"
                  onClick={clearChat}
                  aria-label="Clear conversation"
                  title={lang === 'te' ? 'సంభాషణ తొలగించు' : 'Clear chat'}
                >
                  🗑
                </button>
              )}
              <button
                type="button"
                className="chat-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat panel"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages area */}
          <div className="chat-messages-area" role="log" aria-live="polite">

            {/* Welcome / empty state */}
            {messages.length === 0 && (
              <div className="chat-welcome">
                <p className="chat-welcome-text">
                  {lang === 'te'
                    ? 'నమస్కారం! నేను మీ పంట ఆరోగ్యం మరియు వాతావరణ సలహాలకు సహాయపడతాను.'
                    : 'Hello! I can help you with follow-up questions about your crop diagnosis, treatment timing, or general farming advice.'}
                </p>
                {!hasResult && (
                  <p className="chat-welcome-hint">
                    {lang === 'te'
                      ? '💡 ముందు పంట పరీక్ష చేస్తే నేను మరింత నిర్దిష్ట సలహా ఇవ్వగలను.'
                      : '💡 Run a crop diagnosis first for more specific, context-aware answers.'}
                  </p>
                )}
              </div>
            )}

            {/* Quick-question chips */}
            {showSuggestions && (
              <div className="chat-suggestions">
                <p className="suggestions-label">
                  {lang === 'te' ? 'సూచించిన ప్రశ్నలు:' : 'Suggested questions:'}
                </p>
                <div className="suggestions-chips">
                  {suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="suggestion-chip"
                      onClick={() => handleQuickQuestion(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message bubbles */}
            {messages.map((msg, i) => (
              <ChatBubble key={i} msg={msg} lang={lang} />
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="chat-bubble-row ai-row">
                <span className="chat-avatar ai-avatar" aria-hidden="true">🌿</span>
                <div className="chat-bubble ai-bubble">
                  <TypingDots />
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="chat-error-msg" role="alert">
                ⚠️ {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <form className="chat-input-area" onSubmit={handleSubmit}>
            {/* Voice listening indicator */}
            {listening && (
              <div className="chat-listening-bar" aria-live="assertive">
                <span className="listening-pulse" aria-hidden="true" />
                {lang === 'te' ? 'వింటోంది… మాట్లాడండి' : 'Listening… speak now'}
              </div>
            )}

            <div className="chat-input-row">
              <input
                ref={inputRef}
                type="text"
                className="chat-text-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={listening ? (lang === 'te' ? 'వింటోంది…' : 'Listening…') : placeholderText}
                disabled={loading || listening}
                aria-label={lang === 'te' ? 'ప్రశ్న టైప్ చేయండి' : 'Type your question'}
                maxLength={500}
              />

              {/* Mic button */}
              {hasSpeechSupport && (
                <button
                  type="button"
                  className={`chat-mic-btn ${listening ? 'mic-active' : ''}`}
                  onClick={toggleListening}
                  disabled={loading}
                  aria-label={listening ? 'Stop recording' : 'Start voice input'}
                  title={listening
                    ? (lang === 'te' ? 'వినడం ఆపు' : 'Stop listening')
                    : (lang === 'te' ? 'మాట్లాడి అడగండి' : 'Speak your question')}
                >
                  {listening ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                      <rect x="6" y="6" width="12" height="12" rx="2" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="18" height="18">
                      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                    </svg>
                  )}
                </button>
              )}

              {/* Send button */}
              <button
                type="submit"
                className="chat-send-btn"
                disabled={loading || listening || !input.trim()}
                aria-label={lang === 'te' ? 'పంపు' : 'Send message'}
              >
                {loading ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" className="spin">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 019 5.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
