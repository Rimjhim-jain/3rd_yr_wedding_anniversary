import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import MemoryModal from './MemoryModal'

const sections = [
  {
    id: 'bride',
    title: 'The Bride',
    images: [
      { src: '/bride.JPG',   caption: 'The Beautiful Bride' },
      { src: '/bride_1.JPG', caption: 'Radiant & Glowing' },
      { src: '/bride_2.JPG', caption: 'Simply Stunning' },
    ],
  },
  {
    id: 'groom',
    title: 'The Groom',
    images: [
      { src: '/groom.JPG',   caption: 'The Handsome Groom' },
      { src: '/groom_1.JPG', caption: 'Dashing as Ever' },
      { src: '/groom_2.JPG', caption: 'All Smiles' },
    ],
  },
  {
    id: 'together',
    title: 'Together',
    images: [
      { src: '/bride_groom.JPG',   caption: 'Two Hearts, One Journey' },
      { src: '/bride_groom_1.JPG', caption: 'Made for Each Other' },
      { src: '/bride_groom_2.JPG', caption: 'Forever Starts Here' },
    ],
  },
  {
    id: 'family',
    title: 'Family & Loved Ones',
    images: [
      { src: '/bride_mother.JPG',       caption: 'With Mom' },
      { src: '/bride_sister.JPG',       caption: 'Sisters Forever' },
      { src: '/bride_brother.JPG',      caption: 'Brother & Sister' },
      { src: '/bride_siblings.JPG',     caption: 'The Siblings' },
      { src: '/groom_sisterinlaw.JPG',  caption: 'Sister-in-Law' },
      { src: '/groom_brotherinlaw.JPG', caption: 'Brother-in-Law' },
    ],
  },
  {
    id: 'moments',
    title: 'Family Moments',
    images: [
      { src: '/fam_1.JPG', caption: 'Together as One' },
      { src: '/fam_2.JPG', caption: 'Family Love' },
      { src: '/fam_3.JPG', caption: 'Cherished Memories' },
    ],
  },
]

// ── Floating petals ──────────────────────────────────────────────
const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i / 16) * 100 + Math.random() * 6}%`,
  animationDelay: `${Math.random() * 10}s`,
  animationDuration: `${7 + Math.random() * 7}s`,
  fontSize: `${13 + Math.random() * 12}px`,
}))

function FloatingPetals() {
  return (
    <div className="petals-container" aria-hidden="true">
      {PETALS.map((style, i) => (
        <div key={i} className="petal" style={style} />
      ))}
    </div>
  )
}

// ── Lightbox ─────────────────────────────────────────────────────
function Lightbox({ images, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex)
  const touchStartX = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIdx(i => (i + 1) % images.length)
      if (e.key === 'ArrowLeft')  setIdx(i => (i - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [images.length, onClose])

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 50) dx < 0
      ? setIdx(i => (i + 1) % images.length)
      : setIdx(i => (i - 1 + images.length) % images.length)
    touchStartX.current = null
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true"
      onClick={onClose} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <button className="lb-close" onClick={onClose} aria-label="Close">✕</button>
      <button className="lb-arrow lb-prev"
        onClick={e => { e.stopPropagation(); setIdx(i => (i - 1 + images.length) % images.length) }}
        aria-label="Previous">&#8592;</button>
      <div className="lb-img-wrap" onClick={e => e.stopPropagation()}>
        <img key={idx} src={images[idx].src} alt={images[idx].caption} className="lb-img" />
        <p className="lb-caption">{images[idx].caption}</p>
        <span className="lb-counter">{idx + 1} / {images.length}</span>
      </div>
      <button className="lb-arrow lb-next"
        onClick={e => { e.stopPropagation(); setIdx(i => (i + 1) % images.length) }}
        aria-label="Next">&#8594;</button>
    </div>
  )
}

// ── Image Card ───────────────────────────────────────────────────
function ImageCard({ src, caption, onClick }) {
  const [loaded, setLoaded] = useState(false)
  const [hearts, setHearts] = useState(0)
  const [burst, setBurst] = useState(false)
  const cardRef = useRef(null)

  // Scroll-reveal via IntersectionObserver
  useEffect(() => {
    const el = cardRef.current
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('revealed'); obs.disconnect() } },
      { threshold: 0.15 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const handleHeart = (e) => {
    e.stopPropagation()
    setHearts(h => h + 1)
    setBurst(true)
    setTimeout(() => setBurst(false), 600)
  }

  return (
    <div ref={cardRef} className={`img-card ${loaded ? 'loaded' : ''}`} onClick={onClick}>
      <div className="img-wrap">
        <img src={src} alt={caption} onLoad={() => setLoaded(true)} />
        <div className="img-overlay">
          <span className="zoom-icon">🔍</span>
        </div>
      </div>
      <div className="card-footer">
        <p className="caption">{caption}</p>
        <button className={`heart-btn ${burst ? 'burst' : ''}`} onClick={handleHeart} aria-label="Love this">
          ❤ {hearts > 0 && <span className="heart-count">{hearts}</span>}
        </button>
      </div>
    </div>
  )
}

// ── Sticky Nav ───────────────────────────────────────────────────
function StickyNav({ active }) {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <nav className="sticky-nav" aria-label="Section navigation">
      {sections.map(s => (
        <button key={s.id} className={`nav-pill ${active === s.id ? 'nav-active' : ''}`}
          onClick={() => scrollTo(s.id)}>
          {s.title}
        </button>
      ))}
    </nav>
  )
}

// ── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [visible, setVisible] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [activeSection, setActiveSection] = useState(sections[0].id)
  const [showMemory, setShowMemory] = useState(false)

  useEffect(() => { setTimeout(() => setVisible(true), 100) }, [])

  // Track active section on scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id) })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sections.forEach(s => {
      const el = document.getElementById(s.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  const openLightbox = useCallback((images, startIndex) => {
    setLightbox({ images, startIndex })
  }, [])

  return (
    <div className={`app ${visible ? 'visible' : ''}`}>
      <FloatingPetals />

      {/* Hero */}
      <header className="hero">
        <div className="hero-inner">
          <p className="pre-title">✨ Celebrating ✨</p>
          <h1>3 Years of Togetherness</h1>
          <p className="subtitle">Happy 3rd Wedding Anniversary</p>
          <p className="names">Wishing you both endless love, laughter &amp; beautiful tomorrows 💕</p>
          <div className="heart-row" aria-hidden="true">🌸 💍 🌸</div>

          {/* Memory Reel trigger card */}
          <button className="memory-card" onClick={() => setShowMemory(true)} aria-label="Open memory reel">
            <div className="memory-card-filmstrip" aria-hidden="true">
              {[1,4,7,10,13,16,19].map(n => (
                <div key={n} className="film-thumb" style={{ backgroundImage: `url(/moments/moment_${n}.jpeg)` }} />
              ))}
            </div>
            <div className="memory-card-body">
              <span className="memory-card-icon">▶</span>
              <div>
                <p className="memory-card-title">3 Years of Memories</p>
                <p className="memory-card-sub">19 moments · tap to play</p>
              </div>
            </div>
          </button>

          <button className="scroll-cta" onClick={() => document.getElementById('bride')?.scrollIntoView({ behavior: 'smooth' })}>
            View the Gallery ↓
          </button>
        </div>
      </header>

      {/* Sticky nav */}
      <StickyNav active={activeSection} />

      {/* Gallery */}
      <main>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="gallery-section">
            <h2>{section.title}</h2>
            <div className="gallery-grid">
              {section.images.map((img, idx) => (
                <ImageCard
                  key={img.src}
                  src={img.src}
                  caption={img.caption}
                  onClick={() => openLightbox(section.images, idx)}
                />
              ))}
            </div>
          </section>
        ))}
      </main>

      {/* Tribute section */}
      <section className="tribute-section">
        <div className="tribute-glow" aria-hidden="true" />
        <div className="tribute-inner">
          <p className="tribute-eyebrow">✦ A Special Place in Every Moment ✦</p>
          <div className="tribute-photo-wrap">
            <img src="/bride_father.png" alt="Bride with her father" className="tribute-photo" />
            <div className="tribute-photo-ring" aria-hidden="true" />
          </div>
          <blockquote className="tribute-quote">
            "Far away, but always right there with you."
          </blockquote>
          <p className="tribute-msg">
            Some people leave footprints so deep, no distance can erase them.
            Papa, your love lives in her laughter, her grace, and the beautiful life she is building.
            Not beside her — but never truly away either. 🌻
          </p>
          <p className="tribute-closing">Forever her first hero. Always watching. Always proud. 💛</p>
        </div>
      </section>

      <footer>
        <p>💐 Three years down, forever to go 💐</p>
        <p className="footer-sub">With all our love &amp; best wishes</p>
      </footer>

      {/* Memory Modal */}
      {showMemory && <MemoryModal key={Date.now()} onClose={() => setShowMemory(false)} />}

      {/* Lightbox */}
      {lightbox && (
        <Lightbox
          images={lightbox.images}
          startIndex={lightbox.startIndex}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  )
}
