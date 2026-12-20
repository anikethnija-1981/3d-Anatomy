import { useEffect, useState } from 'react'
import { CheckCircle2, Download, RefreshCw, WifiOff, X } from 'lucide-react'
import { registerSW } from 'virtual:pwa-register'

const INSTALLED_KEY = 'biopbl-pwa-installed-v1'

function isStandaloneApp() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true
  )
}

function wasInstalled() {
  try {
    return window.localStorage.getItem(INSTALLED_KEY) === 'true'
  } catch {
    return false
  }
}

function rememberInstalled() {
  try {
    window.localStorage.setItem(INSTALLED_KEY, 'true')
  } catch {
    // The installed state may still be detected by display mode when storage is unavailable.
  }
}

export default function PwaExperience() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(isStandaloneApp() || wasInstalled())
  const [installAvailable, setInstallAvailable] = useState(false)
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
      if (isStandaloneApp() || wasInstalled()) {
        setIsInstalled(true)
        setInstallAvailable(false)
        return
      }
      setInstallPrompt(event)
      setInstallAvailable(true)
    }
    function onInstalled() {
      rememberInstalled()
      setIsInstalled(true)
      setInstallPrompt(null)
      setInstallAvailable(false)
      setShowInstallGuide(false)
    }
    function onDisplayModeChange() {
      if (isStandaloneApp()) {
        rememberInstalled()
        setIsInstalled(true)
        setInstallPrompt(null)
        setInstallAvailable(false)
      }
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
    const standaloneQuery = window.matchMedia('(display-mode: standalone)')
    standaloneQuery.addEventListener?.('change', onDisplayModeChange)
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstallAvailable)
      window.removeEventListener('appinstalled', onInstalled)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      standaloneQuery.removeEventListener?.('change', onDisplayModeChange)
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
    setInstallAvailable(false)
  }

  return (
    <>
      {isInstalled ? (
        <div className="pwa-install-button pwa-installed-status" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>App installed</span>
        </div>
      ) : installAvailable && installPrompt ? (
        <button type="button" className="pwa-install-button" onClick={installApp}>
          <Download size={16} />
          <span>Install app</span>
        </button>
      ) : null}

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
            <h2 id="install-guide-title">Install BIOPBL</h2>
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
