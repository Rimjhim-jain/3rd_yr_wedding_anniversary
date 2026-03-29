import { useEffect, useRef } from 'react'
import Slideshow from './Slideshow'
import './MemoryModal.css'

export default function MemoryModal({ onClose }) {
  const overlayRef = useRef(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div ref={overlayRef} className="mm-overlay" role="dialog" aria-modal="true" aria-label="Memory reel">
      <div className="mm-modal">
        <button className="mm-close" onClick={onClose} aria-label="Close memory reel">✕</button>
        <Slideshow />
      </div>
    </div>
  )
}
