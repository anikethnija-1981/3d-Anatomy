import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { publicUrl } from '../lib/publicUrl.js'
import {
  Activity,
  BookOpen,
  Box,
  GraduationCap,
  HeartPulse,
  House,
  Info,
  LogOut,
  Menu,
  Network,
  UserRound,
  X,
  Sun,
  Moon,
} from 'lucide-react'
import SearchBox from './SearchBox.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const LINKS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/explorer', label: '3D Body Explorer', icon: Box },
  { to: '/systems', label: 'Organ Systems', icon: Network },
  { to: '/learn', label: 'Learning Mode', icon: GraduationCap },
  { to: '/animations', label: 'Animations', icon: Activity },
  { to: '/quiz', label: 'Quiz Center', icon: BookOpen },
  { to: '/progress', label: 'My Progress', icon: HeartPulse },
  { to: '/diseases', label: 'Disease Information', icon: HeartPulse },
  { to: '/about', label: 'About Project', icon: Info },
]

const MOBILE = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/explorer', label: '3D', icon: Box },
  { to: '/systems', label: 'Systems', icon: Network },
  { to: '/quiz', label: 'Quiz', icon: BookOpen },
]

function Item({ to, label, icon: Icon, end, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `nav-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
          isActive ? 'is-active' : ''
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [more, setMore] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const explorer = location.pathname === '/explorer'

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    localStorage.setItem('anatomy-theme', next)
  }

  function signOut() {
    try {
      logout()
      setMore(false)
      navigate('/welcome', { replace: true })
    } catch {
      window.alert('Unable to sign out because this browser could not clear the demo session.')
    }
  }

  if (explorer) {
    return (
      <div className="h-dvh w-full overflow-hidden bg-[var(--bg)] text-[var(--text)]">
        <Outlet />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <aside className="app-sidebar fixed inset-y-0 left-0 z-30 hidden w-64 flex-col px-4 py-5 lg:flex">
        <NavLink to="/" className="brand-lockup px-2">
          <span className="brand-mark"><img src={publicUrl('/anatomy-logo.png')} alt="" /></span>
          <span>
            <p className="font-display text-xl">3D Anatomy</p>
            <p className="brand-kicker text-[10px] font-bold uppercase tracking-[0.16em]">Learning system</p>
          </span>
        </NavLink>
        <nav className="mt-7 flex flex-1 flex-col gap-1 overflow-auto">
          {LINKS.map((link) => (
            <Item key={link.to} {...link} />
          ))}
        </nav>
        <div className="mt-4 border-t pt-4">
          <div className="flex items-center gap-2 px-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
              <UserRound size={17} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user?.fullName}</p>
              <p className="text-[11px] font-semibold capitalize text-slate-400">{user?.role} account</p>
            </div>
          </div>
          <button type="button" className="btn-quiet mt-3 w-full justify-center" onClick={signOut}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
        <div className="sidebar-footer px-2 pt-4">
          <img src={publicUrl('/anatomy-logo.png')} alt="" />
          <p className="text-[10px] leading-relaxed text-slate-500">
            Computer Science and Engineering
            <br />
            III Semester – S3-A
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className={`app-header sticky top-0 z-20 flex items-center gap-3 px-4 py-3 ${scrolled ? 'is-scrolled' : ''}`}>
          <NavLink to="/" className="font-display text-lg lg:hidden">
            Anatomy
          </NavLink>
          <SearchBox onPick={(organ) => navigate(`/explorer?organ=${organ.id}`)} />
          <button
            type="button"
            className={`theme-toggle ${theme}`}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <span className="theme-toggle-track" aria-hidden="true">
              <Sun className="theme-sun" size={14} />
              <Moon className="theme-moon" size={14} />
              <span className="theme-toggle-thumb" />
            </span>
          </button>
        </header>
        <main className="px-4 py-5 pb-24 lg:px-6 lg:pb-8">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="mobile-nav fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around px-2 py-2 lg:hidden" style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
        {MOBILE.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `mobile-nav-item flex flex-1 flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold ${isActive ? 'is-active' : ''}`}
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
        <button type="button" className="flex flex-1 flex-col items-center gap-1 text-[11px] font-bold text-slate-400" onClick={() => setMore(true)}>
          <Menu size={18} />
          More
        </button>
      </nav>

      {more && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMore(false)}>
          <div className="mobile-more absolute inset-x-3 bottom-20 rounded-3xl p-4" onClick={(event) => event.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-xl text-white">Navigate</p>
              <button type="button" className="btn-quiet" onClick={() => setMore(false)} aria-label="Close menu">
                <X size={16} />
              </button>
            </div>
            <div className="grid gap-1">
              {LINKS.map((link) => (
                <Item key={link.to} {...link} onClick={() => setMore(false)} />
              ))}
            </div>
            <div className="mt-3 border-t border-white/10 pt-3">
              <p className="px-3 text-xs font-bold text-white">{user?.fullName}</p>
              <p className="px-3 text-[11px] capitalize text-slate-400">{user?.role} account</p>
              <button type="button" className="btn-quiet mt-3 w-full justify-center" onClick={signOut}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
