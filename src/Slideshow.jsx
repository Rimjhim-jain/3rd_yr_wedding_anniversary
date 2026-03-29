import { useState, useEffect, useRef, useCallback } from 'react'
import './Slideshow.css'

const SLIDES = Array.from({ length: 19 }, (_, i) => `/moments/moment_${i + 1}.jpeg`)

const CAPTIONS = [
  'Every moment with you is a treasure 💛',
  'Three years of beautiful memories...',
  'Laughter, love & everything in between 🌸',
  'You make every day feel like magic ✨',
  'Side by side, always 💕',
  "Here's to the adventures we've shared...",
  'And the ones still to come 🌍',
  'In every smile, I see our story 😊',
  'Home is wherever we are together 🏡',
  'Three years feels like forever & a blink 💫',
  'Thank you for every memory 🙏',
  'For the quiet moments & the loud ones 🎉',
  'For the ordinary days that felt extraordinary...',
  'You are my favourite chapter 📖',
  'Growing together, one day at a time 🌱',
  "Here's to love that only gets deeper 💍",
  "To the family we've built & the one we're building 👨‍👩‍👧",
  'Three years of choosing each other, every day 💞',
  'Happy 3rd Anniversary — with all our love 🌹',
]

const DURATION = 4500

export default function Slideshow() {
  const [current, setCurrent] = useState(0)
  const [prev, setPrev] = useState(null)
  const [playing, setPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef(null)
  const rafRef = useRef(null)
  const startRef = useRef(null)
  const touchStartX = useRef(null)
  const sectionRef = useRef(null)

  const goTo = useCallback((index) => {
    setPrev(current)
    setCurrent(index)
    setProgress(0)
    startRef.current = performance.now()
  }, [current])

  const next = useCallback(() => goTo((current + 1) % SLIDES.length), [current, goTo])
  const prev_ = useCallback(() => goTo((current - 1 + SLIDES.length) % SLIDES.length), [current, goTo])

  // Auto-advance
  useEffect(() => {
    if (!playing) { clearInterval(timerRef.current); return }
    timerRef.current = setInterval(next, DURATION)
    return () => clearInterval(timerRef.current)
  }, [playing, current, next])

  // Progress RAF
  useEffect(() => {
    if (!playing) { cancelAnimationFrame(rafRef.current); return }
    startRef.current = performance.now()
    const tick = () => {
      const elapsed = performance.now() - startRef.current
      setProgress(Math.min((elapsed / DURATION) * 100, 100))
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, current])

  // Keyboard nav
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev_()
      if (e.key === ' ') { e.preventDefault(); setPlaying(p => !p) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev_])

  // Touch / swipe
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev_()
    touchStartX.current = null
  }

  // Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) sectionRef.current?.requestFullscreen()
    else document.exitFullscreen()
  }

  const kbClass = current % 2 === 0 ? 'kb-zoom-in' : 'kb-zoom-out'

  return (
    <section
      ref={sectionRef}
      className="slideshow"
      aria-label="Memory slideshow"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Blurred background fill */}
      {prev !== null && (
        <div key={`pb-${prev}`} className="slide-bg-blur slide-exit-blur"
          style={{ backgroundImage: `url(${SLIDES[prev]})` }} />
      )}
      <div key={`cb-${current}`} className="slide-bg-blur slide-enter-blur"
        style={{ backgroundImage: `url(${SLIDES[current]})` }} />

      {/* Sharp contained image */}
      {prev !== null && (
        <div key={`pc-${prev}`} className="slide-bg-contain slide-exit-contain"
          style={{ backgroundImage: `url(${SLIDES[prev]})` }} />
      )}
      <div key={`cc-${current}`} className={`slide-bg-contain slide-enter-contain ${kbClass}`}
        style={{ backgroundImage: `url(${SLIDES[current]})` }} />

      {/* Vignette */}
      <div className="slide-overlay" />

      {/* Top bar */}
      <div className="slide-topbar">
        <span className="slide-title-badge">✦ 3 Years of Memories ✦</span>
        <span className="slide-counter">
          {String(current + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
        </span>
      </div>

      {/* Caption */}
      <div key={`cap-${current}`} className="slide-caption">
        <p>{CAPTIONS[current]}</p>
      </div>

      {/* Arrow buttons */}
      <button className="slide-btn slide-btn-left" onClick={prev_} aria-label="Previous">&#8592;</button>
      <button className="slide-btn slide-btn-right" onClick={next} aria-label="Next">&#8594;</button>

      {/* Swipe hint (shows once) */}
      <div className="swipe-hint">swipe to navigate</div>

      {/* Bottom controls */}
      <div className="slide-controls">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="slide-dots" role="tablist">
          {SLIDES.map((_, i) => (
            <button key={i} role="tab" aria-selected={i === current}
              className={`dot ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
        <div className="slide-bottom-row">
          <button className="slide-btn slide-btn-play"
            onClick={() => setPlaying(p => !p)}
            aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? '⏸' : '▶'}
          </button>
          <button className="slide-btn slide-btn-fullscreen"
            onClick={toggleFullscreen} aria-label="Fullscreen">
            ⛶
          </button>
        </div>
      </div>
    </section>
  )
}
