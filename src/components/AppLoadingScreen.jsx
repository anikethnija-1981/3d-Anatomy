import { useEffect, useState } from 'react'
import { publicUrl } from '../lib/publicUrl.js'

export default function AppLoadingScreen() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const started = performance.now()
    let timer

    function finish() {
      const remaining = Math.max(0, 850 - (performance.now() - started))
      timer = window.setTimeout(() => setVisible(false), remaining)
    }

    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })

    return () => {
      window.removeEventListener('load', finish)
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  if (!visible) return null

  return (
    <div className="app-loading-screen" role="status" aria-live="polite">
      <div className="app-loading-orbit" aria-hidden="true" />
      <img src={publicUrl('/anatomy-logo.png')} alt="Interactive 3D Human Anatomy" />
      <p>Interactive 3D Human Anatomy</p>
      <span className="app-loading-indicator" aria-hidden="true">
        <i />
      </span>
    </div>
  )
}
