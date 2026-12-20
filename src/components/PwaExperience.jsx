import { useEffect, useState } from 'react'
import { Download, RefreshCw, WifiOff, X } from 'lucide-react'
import { registerSW } from 'virtual:pwa-register'

export default function PwaExperience() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [online, setOnline] = useState(navigator.onLine)
  const [showOffline, setShowOffline] = useState(!navigator.onLine)
  const [showInstallGuide, setShowInstallGuide] = useState(false)
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [updateServiceWorker, setUpdateServiceWorker] = useState(null)

  useEffect(() => {
    const update = registerSW({
      immediate: true,
      onNeedRefresh() {
        setUpdateAvailable(true)
      },
      onRegisteredSW(registration) {
        if (registration) setUpdateServiceWorker(() => () => update(true))
      },
    })
    setUpdateServiceWorker(() => () => update(true))

    function onInstallAvailable(event) {
      event.preventDefault()
      setInstallPrompt(event)
    }
    function onInstalled() {
      setInstallPrompt(null)
      setShowInstallGuide(false)
    }
    function onOnline() {
      setOnline(true)
      setShowOffline(false)
    }
    function onOffline() {
      setOnline(false)
      setShowOffline(true)
    }

    window.addEventListener('beforeinstallprompt', onInstallAvailable)
    window.addEventListener('appinstalled', onInstalled)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstallAvailable)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  async function installApp() {
    if (!installPrompt) {
      setShowInstallGuide(true)
      return
    }
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  return (
    <>
      <button type="button" className="pwa-install-button" onClick={installApp}>
        <Download size={16} />
        <span>{installPrompt ? 'Install app' : 'Install app'}</span>
      </button>

      {showOffline && (
        <div className="pwa-status pwa-offline" role="status">
          <WifiOff size={18} />
          <div>
            <strong>You’re offline</strong>
            <span>{online ? '' : 'Some uncached 3D models may be unavailable.'}</span>
          </div>
          <button type="button" aria-label="Dismiss offline message" onClick={() => setShowOffline(false)}>
            <X size={15} />
          </button>
        </div>
      )}

      {updateAvailable && (
        <div className="pwa-status pwa-update" role="status">
          <RefreshCw size={18} />
          <div><strong>Update available</strong><span>Reload to use the latest anatomy content.</span></div>
          <button type="button" onClick={() => updateServiceWorker?.()}>Update</button>
        </div>
      )}

      {showInstallGuide && (
        <div className="pwa-guide-backdrop" role="presentation" onClick={() => setShowInstallGuide(false)}>
          <div className="pwa-guide" role="dialog" aria-modal="true" aria-labelledby="install-guide-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="pwa-guide-close" aria-label="Close installation guide" onClick={() => setShowInstallGuide(false)}>
              <X size={16} />
            </button>
            <span className="pwa-guide-icon"><Download size={22} /></span>
            <h2 id="install-guide-title">Install Anatomy 3D</h2>
            <p>
              On iPhone or iPad, open in Safari and choose <strong>Share → Add to Home Screen</strong>.
              On Android, use Chrome or Edge and choose <strong>Install app</strong>.
            </p>
            <ol>
              <li>Open the browser menu.</li>
              <li>Select “Install app” or “Add to Home screen”.</li>
              <li>Confirm the installation.</li>
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
