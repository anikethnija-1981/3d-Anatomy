import { useRef, useState } from 'react'
import { publicUrl } from '../lib/publicUrl.js'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  IdCard,
  LockKeyhole,
  LoaderCircle,
  Mail,
  Microscope,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  Sun,
  Moon,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import './WelcomeLogin.css'

const ROLES = {
  student: {
    label: 'Student',
    shortLabel: 'student',
    icon: GraduationCap,
    description: 'Explore, learn, and track your anatomy progress.',
    identifier: 'USN / Student ID',
    loginId: 'Email or USN / Student ID',
  },
  lecturer: {
    label: 'Lecturer',
    shortLabel: 'lecturer',
    icon: Stethoscope,
    description: 'Access the anatomy learning portal as an educator.',
    identifier: 'Faculty ID',
    loginId: 'Official email or Faculty ID',
  },
}

const SEMESTERS = ['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester']
const REMEMBER_KEY = 'anatomy-pbl-remembered-login-v1'

function getRememberedLogin(role) {
  try {
    const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) || '{}')
    return typeof saved[role] === 'string' ? saved[role] : ''
  } catch {
    return ''
  }
}

export default function WelcomeLogin() {
  const { user, sessionError, register, login, resetPassword } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [role, setRole] = useState('')
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const submitLock = useRef(false)
  const [values, setValues] = useState({
    fullName: '',
    identifier: '',
    email: '',
    department: '',
    semester: '',
    loginId: '',
    password: '',
    confirmPassword: '',
  })
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    localStorage.setItem('anatomy-theme', next)
  }

  if (user) return <Navigate to="/" replace />

  const selectedRole = ROLES[role]
  const RoleIcon = selectedRole?.icon
  const destination = location.state?.from
    ? `${location.state.from.pathname || '/'}${location.state.from.search || ''}${location.state.from.hash || ''}`
    : '/'

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccess('')
  }

  function chooseRole(nextRole) {
    setRole(nextRole)
    setMode('login')
    const rememberedLogin = getRememberedLogin(nextRole)
    setRemember(Boolean(rememberedLogin))
    setValues((current) => ({ ...current, loginId: rememberedLogin }))
    setError('')
    setSuccess('')
  }

  function chooseMode(nextMode) {
    setMode(nextMode)
    setError('')
    setSuccess('')
  }

  async function submit(event) {
    event.preventDefault()
    if (submitLock.current) return

    if (mode === 'login') {
      const loginId = values.loginId.trim()
      const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginId)
      const looksLikeId = /^[a-zA-Z0-9][a-zA-Z0-9._/-]{2,79}$/.test(loginId)
      if (!looksLikeEmail && !looksLikeId) {
        setError('Enter a valid email address or student/faculty ID.')
        return
      }
      if (values.password.length < 8) {
        setError('Your password must be at least 8 characters.')
        return
      }
    }

    submitLock.current = true
    setError('')
    setSuccess('')
    setBusy(true)
    try {
      if (mode === 'register') {
        if (values.password !== values.confirmPassword) {
          throw new Error('The passwords do not match.')
        }
        await register({
          role,
          fullName: values.fullName,
          identifier: values.identifier,
          email: values.email,
          department: values.department,
          semester: values.semester,
          password: values.password,
        })
        navigate(destination, { replace: true })
        return
      }

      if (mode === 'reset') {
        if (values.password !== values.confirmPassword) {
          throw new Error('The passwords do not match.')
        }
        await resetPassword({
          role,
          email: values.email,
          identifier: values.identifier,
          password: values.password,
        })
        setSuccess('Your demo password was reset on this device. No email was sent.')
        setValues((current) => ({ ...current, loginId: values.email, password: '', confirmPassword: '' }))
        setMode('login')
        return
      }

      await login({ role, loginId: values.loginId.trim(), password: values.password })
      const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) || '{}')
      if (remember) saved[role] = values.loginId.trim()
      else delete saved[role]
      localStorage.setItem(REMEMBER_KEY, JSON.stringify(saved))
      setSuccess(`Welcome back. Signing you in as ${selectedRole.shortLabel}…`)
      await new Promise((resolve) => window.setTimeout(resolve, 650))
      navigate(destination, { replace: true })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
      submitLock.current = false
    }
  }

  function startOver() {
    setRole('')
    setMode('login')
    setError('')
    setSuccess('')
  }

  const isRegistration = mode === 'register'
  const isReset = mode === 'reset'
  return (
    <main
      className="auth-page"
      onMouseMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width - 0.5
        const y = (event.clientY - bounds.top) / bounds.height - 0.5
        event.currentTarget.style.setProperty('--pointer-x', `${x * 18}px`)
        event.currentTarget.style.setProperty('--pointer-y', `${y * 18}px`)
      }}
    >
      <button
        type="button"
        className="auth-theme-toggle"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </button>
      <div className="auth-orb auth-orb-one" aria-hidden="true" />
      <div className="auth-orb auth-orb-two" aria-hidden="true" />
      <div className="auth-float auth-float-one" aria-hidden="true" />
      <div className="auth-float auth-float-two" aria-hidden="true" />
      <div className="auth-float auth-float-three" aria-hidden="true" />
      <div className="auth-shell">
        <section className="auth-story">
          <div className="auth-brand">
            <span className="auth-brand-mark"><img src={publicUrl('/anatomy-logo.png')} alt="" /></span>
            <span>
              <strong>3D Anatomy</strong>
              <small>Interactive learning system</small>
            </span>
          </div>
          <div className="auth-story-copy">
            <span className="auth-eyebrow"><Sparkles size={14} /> Learn the human body in 3D</span>
            <h1>See anatomy<br />from a new <em>perspective.</em></h1>
            <p>Explore organ systems, follow body functions, and build your understanding in an immersive learning space.</p>
            <div className="auth-highlights">
              <span><CheckCircle2 size={16} /> Interactive 3D models</span>
              <span><CheckCircle2 size={16} /> Guided lessons and quizzes</span>
              <span><CheckCircle2 size={16} /> Progress saved on this device</span>
            </div>
          </div>
          <div className="auth-story-footer">
            <BookOpen size={16} />
            <span>Built for curious minds and lifelong learning</span>
          </div>
        </section>

        <section className="auth-panel" aria-live="polite">
          {!role ? (
            <div className="auth-role-view">
              <span className="auth-step">YOUR LEARNING SPACE</span>
              <h2>Welcome! How would you like to continue?</h2>
              <p className="auth-subtitle">Choose your role to get started with 3D Anatomy.</p>
              <div className="auth-role-options">
                {Object.entries(ROLES).map(([id, item]) => {
                  const Icon = item.icon
                  return (
                    <button className={`auth-role-card auth-role-${id}`} type="button" key={id} onClick={() => chooseRole(id)}>
                      <span className="auth-role-icon"><Icon size={25} /></span>
                      <span className="auth-role-text">
                        <strong>{item.label}</strong>
                        <small>{item.description}</small>
                      </span>
                      <ArrowRight className="auth-role-arrow" size={19} />
                    </button>
                  )
                })}
              </div>
              <p className="auth-demo-note"><ShieldCheck size={15} /> Demonstration sign-in · accounts stay in this browser</p>
            </div>
          ) : (
            <div className="auth-form-view" key={`${role}-${mode}`}>
              <button type="button" className="auth-back" onClick={startOver}>
                <ArrowLeft size={16} /> Change role
              </button>
              <div className="auth-form-heading">
                <span className={`auth-role-icon auth-role-icon-${role}`}><RoleIcon size={23} /></span>
                <div>
                  <span className="auth-step">{selectedRole.label.toUpperCase()} ACCESS</span>
                  <h2>{isRegistration ? 'Create your account' : isReset ? 'Reset your password' : 'Welcome back'}</h2>
                </div>
              </div>
              <p className="auth-subtitle">
                {isRegistration
                  ? `Register as a ${selectedRole.shortLabel} to enter the learning portal.`
                  : isReset
                    ? 'Confirm your email and ID to reset your local demo password.'
                    : `Sign in to continue as a ${selectedRole.shortLabel}.`}
              </p>

              {mode !== 'reset' && (
                <div className="auth-tabs" role="tablist" aria-label="Account options">
                  <button type="button" role="tab" aria-selected={!isRegistration} className={!isRegistration ? 'is-selected' : ''} onClick={() => chooseMode('login')}>Sign in</button>
                  <button type="button" role="tab" aria-selected={isRegistration} className={isRegistration ? 'is-selected' : ''} onClick={() => chooseMode('register')}>Create account</button>
                </div>
              )}

              {sessionError && <p className="auth-message auth-message-error" role="alert">{sessionError}</p>}
              {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
              {success && <p className="auth-message auth-message-success" role="status">{success}</p>}

              <form className="auth-form" onSubmit={submit}>
                {isRegistration && (
                  <>
                    <label className="auth-field">
                      <span>Full name</span>
                      <span className="auth-input-wrap"><UserRound size={17} /><input autoComplete="name" required maxLength={100} value={values.fullName} onChange={(event) => update('fullName', event.target.value)} placeholder="Your full name" /></span>
                    </label>
                    <div className="auth-field-row">
                      <label className="auth-field">
                        <span>{selectedRole.identifier}</span>
                        <span className="auth-input-wrap"><IdCard size={17} /><input autoComplete="off" required maxLength={80} value={values.identifier} onChange={(event) => update('identifier', event.target.value)} placeholder={role === 'student' ? 'e.g. 1AB23CS001' : 'e.g. FAC1024'} /></span>
                      </label>
                      <label className="auth-field">
                        <span>{role === 'student' ? 'Semester' : 'Department'}</span>
                        <span className="auth-input-wrap auth-select-wrap">
                          {role === 'student'
                            ? <select required value={values.semester} onChange={(event) => update('semester', event.target.value)}><option value="" disabled>Select semester</option>{SEMESTERS.map((semester) => <option key={semester} value={semester}>{semester}</option>)}</select>
                            : <input required maxLength={100} value={values.department} onChange={(event) => update('department', event.target.value)} placeholder="e.g. Anatomy" />}
                        </span>
                      </label>
                    </div>
                    {role === 'student' && (
                      <label className="auth-field">
                        <span>Department / Branch</span>
                        <span className="auth-input-wrap"><Microscope size={17} /><input required maxLength={100} value={values.department} onChange={(event) => update('department', event.target.value)} placeholder="e.g. Computer Science" /></span>
                      </label>
                    )}
                  </>
                )}

                {(isRegistration || isReset) && (
                  <label className="auth-field">
                    <span>{role === 'lecturer' ? 'Official email address' : 'Email address'}</span>
                    <span className="auth-input-wrap"><Mail size={17} /><input type="email" autoComplete="email" required maxLength={254} value={values.email} onChange={(event) => update('email', event.target.value)} placeholder={role === 'lecturer' ? 'name@institution.edu' : 'you@example.com'} /></span>
                  </label>
                )}

                {mode === 'login' && (
                  <label className="auth-field">
                    <span>{selectedRole.loginId}</span>
                    <span className="auth-input-wrap"><Mail className="auth-field-icon" size={17} /><input autoComplete="username" required maxLength={254} value={values.loginId} onChange={(event) => update('loginId', event.target.value)} placeholder={role === 'student' ? 'Email address or USN' : 'Official email or Faculty ID'} /></span>
                  </label>
                )}

                {isReset && (
                  <label className="auth-field">
                    <span>{selectedRole.identifier}</span>
                    <span className="auth-input-wrap"><IdCard size={17} /><input required maxLength={80} value={values.identifier} onChange={(event) => update('identifier', event.target.value)} placeholder={role === 'student' ? 'Your USN / Student ID' : 'Your Faculty ID'} /></span>
                  </label>
                )}

                {(
                  <label className="auth-field">
                    <span>{isRegistration || isReset ? 'New password' : 'Password'}</span>
                    <span className="auth-input-wrap"><LockKeyhole className="auth-field-icon" size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete={isRegistration || isReset ? 'new-password' : 'current-password'} required maxLength={128} value={values.password} onChange={(event) => update('password', event.target.value)} placeholder="At least 8 characters" /><button className="auth-password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((current) => !current)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
                  </label>
                )}

                {(isRegistration || isReset) && (
                  <label className="auth-field">
                    <span>Confirm password</span>
                    <span className="auth-input-wrap"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} maxLength={128} value={values.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} placeholder="Enter your password again" /></span>
                  </label>
                )}

                {mode === 'login' && (
                  <div className="auth-form-help">
                    <label className="auth-remember">
                      <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
                      <span className="auth-remember-copy"><strong>Remember me</strong><small>Save this ID on this device</small></span>
                    </label>
                    <button type="button" onClick={() => chooseMode('reset')}>Forgot password?</button>
                  </div>
                )}

                {isReset && <p className="auth-reset-note">This demo reset checks your email and ID on this device. It does not send an email.</p>}

                <button className="auth-submit" type="submit" disabled={busy}>
                  {busy ? <><LoaderCircle className="auth-submit-spinner" size={17} /> {isRegistration ? 'Creating account…' : isReset ? 'Resetting password…' : 'Signing in…'}</> : <>{isRegistration ? 'Create account' : isReset ? 'Reset password' : 'Sign in'} <ArrowRight size={17} /></>}
                </button>
              </form>

              {isReset && <button className="auth-back auth-back-reset" type="button" onClick={() => chooseMode('login')}><ArrowLeft size={15} /> Back to sign in</button>}
              <p className="auth-privacy-note"><LockKeyhole size={13} /> Demo only. Do not use a real or reused password.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
