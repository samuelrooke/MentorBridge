import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { TOURS } from '../content/guides'
import { useViewer } from '../context/viewer'
import { TOUR_EVENT, markTourSeen, tourSeen } from '../lib/tour'

// A short walkthrough in a dialog. Opens once for a new student, mentor or company, and on request.
// Not shown while an admin views as someone else.
export default function WelcomeTour() {
  const { viewer, viewingAs } = useViewer()
  const role = viewer?.role && viewer.role !== 'admin' && !viewingAs ? viewer.role : null
  const [open, setOpen] = useState(() => Boolean(role && !tourSeen(role)))
  const [step, setStep] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const start = () => { setStep(0); setOpen(true) }
    window.addEventListener(TOUR_EVENT, start)
    return () => window.removeEventListener(TOUR_EVENT, start)
  }, [])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && role && !element.open) element.showModal()
    if ((!open || !role) && element.open) element.close()
  }, [open, role])

  if (!role) return null
  const steps = TOURS[role]
  const current = steps[step]
  const last = step === steps.length - 1

  function close() {
    if (role) markTourSeen(role)
    setOpen(false)
  }

  return (
    <dialog ref={dialog} className="tour" aria-labelledby="tour-title" onCancel={(event) => { event.preventDefault(); close() }}>
      <div className="tour-progress" aria-hidden="true">{steps.map((item, index) => <span key={item.title} className={index <= step ? 'is-on' : undefined} />)}</div>
      <p className="eyebrow">Step {step + 1} of {steps.length}</p>
      <h2 id="tour-title" key={current.title} className="tour-title">{current.title}</h2>
      <p className="muted" key={`${current.title}-text`}>{current.text}</p>
      {current.link && <Link className="text-link" to={current.link.to} onClick={close}>{current.link.label}</Link>}
      <div className="tour-actions">
        <button type="button" className="link-button" onClick={close}>{last ? 'Close' : 'Skip the tour'}</button>
        <div>
          {step > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(step - 1)}>Back</button>}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => (last ? close() : setStep(step + 1))}>{last ? 'Let’s start' : 'Next'}</button>
        </div>
      </div>
    </dialog>
  )
}
