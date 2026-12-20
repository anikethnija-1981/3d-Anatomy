import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ImmersiveEffects() {
  const location = useLocation()

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    let frame = 0

    const updatePointer = (event) => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        const x = event.clientX / window.innerWidth - 0.5
        const y = event.clientY / window.innerHeight - 0.5
        document.documentElement.style.setProperty('--pointer-x', `${x * 18}px`)
        document.documentElement.style.setProperty('--pointer-y', `${y * 18}px`)
        document.documentElement.style.setProperty('--pointer-x-n', x.toFixed(3))
        document.documentElement.style.setProperty('--pointer-y-n', y.toFixed(3))
        frame = 0
      })
    }

    if (!reduced) window.addEventListener('pointermove', updatePointer, { passive: true })

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })

    const cleanups = []
    let mutationObserver

    const observeRevealItems = () => {
      const revealItems = Array.from(document.querySelectorAll('.glass-card, .hero-copy, main section'))
      revealItems.forEach((item) => {
        if (!item.classList.contains('cinematic-reveal')) item.classList.add('cinematic-reveal')
        observer.observe(item)
      })
    }

    const attachCardTilt = () => {
      const cards = Array.from(document.querySelectorAll('.glass-card'))

    if (!reduced && !coarse) {
      cards.forEach((card) => {
        if (card.dataset.tiltAttached === 'true') return
        card.dataset.tiltAttached = 'true'
        const onMove = (event) => {
          const bounds = card.getBoundingClientRect()
          const x = (event.clientX - bounds.left) / bounds.width - 0.5
          const y = (event.clientY - bounds.top) / bounds.height - 0.5
          card.style.setProperty('--card-rx', `${-y * 5}deg`)
          card.style.setProperty('--card-ry', `${x * 7}deg`)
          card.style.setProperty('--card-x', `${x * 8}px`)
          card.style.setProperty('--card-y', `${y * 8}px`)
          card.classList.add('is-tilting')
        }
        const onLeave = () => {
          card.classList.remove('is-tilting')
          card.style.setProperty('--card-rx', '0deg')
          card.style.setProperty('--card-ry', '0deg')
          card.style.setProperty('--card-x', '0px')
          card.style.setProperty('--card-y', '0px')
        }
        card.addEventListener('pointermove', onMove)
        card.addEventListener('pointerleave', onLeave)
        cleanups.push(() => {
          card.dataset.tiltAttached = 'false'
          card.removeEventListener('pointermove', onMove)
          card.removeEventListener('pointerleave', onLeave)
        })
      })
    }
    }

    observeRevealItems()
    attachCardTilt()
    mutationObserver = new MutationObserver(() => {
      observeRevealItems()
      attachCardTilt()
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', updatePointer)
      observer.disconnect()
      mutationObserver?.disconnect()
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [location.pathname])

  return null
}
