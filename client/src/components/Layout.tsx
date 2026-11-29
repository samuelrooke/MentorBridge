import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useViewer } from '../context/viewer'
import { useMatches } from '../lib/useMatches'
import { useUnreadCounts } from '../lib/useUnreadCounts'
import ErrorBoundary from './ErrorBoundary'
import ViewAsSwitcher from './ViewAsSwitcher'
import WelcomeTour from './WelcomeTour'
import Wordmark from './Wordmark'

const roleNames = { student: 'student', mentor: 'mentor', company: 'company', admin: 'admin' }

export default function Layout() {
  const { signOut } = useAuth()
  // The menu follows whoever the app is showing, so an admin viewing as a student
  // gets exactly the student's menu (plus the "View as" switch).
  const { viewer, viewingAs, isAdmin, setViewingAs } = useViewer()
  const navigate = useNavigate()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  const firstPage = useRef(true)

  // After moving to another page, put keyboard and screen reader focus at the start of the new page.
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false
      return
    }
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [location.pathname])
  const { matches } = useMatches(viewer?.role, viewer?.id)
  const unreadCounts = useUnreadCounts(matches, viewer?.id)
  const unreadTotal = Object.values(unreadCounts).reduce((total, count) => total + count, 0)
  const role = viewer?.role

  // Unread messages in the browser tab, like other messengers: "(2) MentorBridge".
  useEffect(() => {
    document.title = unreadTotal ? `(${unreadTotal}) MentorBridge | Your workspace` : 'MentorBridge | Your workspace'
  }, [unreadTotal])
  const hasMatchPages = role === 'student' || role === 'mentor' || role === 'admin'

  function backToAdmin() {
    setViewingAs(null)
    navigate('/dashboard')
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link to="/dashboard" className="no-underline">
            <Wordmark />
          </Link>
          <nav className="topnav" aria-label="Main">
            <NavLink to="/dashboard">Dashboard</NavLink>
            {(role === 'student' || role === 'mentor') && <NavLink to="/matching">Matching</NavLink>}
            {hasMatchPages && <NavLink to="/schedule">Schedule</NavLink>}
            {hasMatchPages && (
              <NavLink to="/messages" className="nav-messages">
                Messages
                {unreadTotal > 0 && <span className="unread-badge" aria-label={`${unreadTotal} unread`}>{unreadTotal}</span>}
              </NavLink>
            )}
            <NavLink to="/learn">Learn</NavLink>
            {(role === 'mentor' || role === 'admin') && <NavLink to="/internships">Internships</NavLink>}
            {!viewingAs && role !== 'admin' && <NavLink to="/profile">Profile</NavLink>}
            {!viewingAs && <NavLink to="/account">Account</NavLink>}
          </nav>
          {isAdmin && <ViewAsSwitcher />}
          <button className="btn btn-ghost btn-sm" onClick={signOut}>
            Log out
          </button>
        </div>
      </header>
      {viewingAs && (
        <div className="view-as-banner" role="status">
          <div className="wrap view-as-banner-inner">
            <p>
              Viewing as <strong>{viewingAs.full_name || viewingAs.email}</strong> ({roleNames[viewingAs.role]}). You see what
              they see. Changes are made by your admin account, and messages are posted as MentorBridge team.
            </p>
            <button className="btn btn-sm btn-on-dark" onClick={backToAdmin}>Back to admin view</button>
          </div>
        </div>
      )}
      <main id="main" ref={main} tabIndex={-1} className="wrap page">
        {/* A new key per page plays the entrance animation on every page change, and resets a crashed page. */}
        <div key={location.pathname} className="page-enter">
          <ErrorBoundary>
            <Outlet context={{ unreadCounts }} />
          </ErrorBoundary>
        </div>
      </main>
      <WelcomeTour key={`${role ?? 'none'}-${viewingAs?.id ?? 'self'}`} />
    </>
  )
}
