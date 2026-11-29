import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth'

// For addresses that don't exist, instead of silently jumping to the dashboard.
export default function NotFound() {
  const { session } = useAuth()
  return (
    <main className="not-found">
      <section className="card stack-sm">
        <p className="eyebrow">Page not found</p>
        <h1>This page doesn’t exist</h1>
        <p className="muted">The link may be old, or there is a typo in the address.</p>
        <div className="hero-actions">
          {session
            ? <Link className="btn btn-primary btn-sm" to="/dashboard">Go to your dashboard</Link>
            : <Link className="btn btn-primary btn-sm" to="/login">Log in</Link>}
          <a className="btn btn-ghost btn-sm" href={import.meta.env.VITE_LANDING_URL || '/'}>MentorBridge homepage</a>
        </div>
      </section>
    </main>
  )
}
