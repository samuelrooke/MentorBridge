import { Component, type ErrorInfo, type ReactNode } from 'react'

// Catches a crash in one page, so the menu keeps working and the person can try again.
// The most common cause is a new version going live while the page is open: the old page then
// asks for files that no longer exist. Reloading fixes that.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const newVersion = /dynamically imported module|Failed to fetch|Loading chunk|Importing a module script failed/i.test(error.message)
    return (
      <section className="card empty-state" role="alert">
        <span className="empty-mark" aria-hidden="true">!</span>
        <div>
          <h1 className="h2-size">{newVersion ? 'There is a new version of MentorBridge' : 'Something went wrong on this page'}</h1>
          <p className="muted">{newVersion
            ? 'Reload the page to get it. Nothing you saved is lost.'
            : 'Reload the page and try again. If it keeps happening, send us a message.'}</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>Reload the page</button>
            <a className="btn btn-ghost btn-sm" href="/dashboard">Go to your dashboard</a>
          </div>
        </div>
      </section>
    )
  }
}
