import { useEffect } from 'react'
import { ArrowRight, Check } from 'lucide-react'

export interface CreatedAccount {
  firstName: string
  lastName: string
  email: string
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Manila',
})

const nextSteps = [
  { num: '01', text: 'Log in with your email' },
  { num: '02', text: 'Record peso spending' },
  { num: '03', text: 'View monthly breakdowns' },
]

export function SignupSuccess({ account }: { account: CreatedAccount }) {
  const fullName = [account.firstName, account.lastName].filter(Boolean).join(' ')
  const today = dateFormat.format(new Date()).toUpperCase()

  useEffect(() => {
    document.title = 'Account created | Wais'
    document.getElementById('form-title')?.focus({ preventScroll: true })
  }, [])

  return (
    <section className="account-form signup-success" aria-labelledby="form-title">
      <p className="signup-badge">
        <span className="signup-badge-dot" aria-hidden="true" />
        ACCOUNT CREATED
      </p>

      <h1 id="form-title" tabIndex={-1}>
        {account.firstName ? `You’re in, ${account.firstName}` : 'Account created'}
        <span className="accent-dot">.</span>
      </h1>

      <p className="form-intro" role="status">
        Your Wais peso ledger is open and ready for your first entry.
      </p>

      <div className="signup-slip">
        <div className="signup-slip-head">
          <span>
            <strong>wais</strong>
            <em aria-hidden="true">.</em> / MEMBER SLIP
          </span>
          <span>{today}</span>
        </div>

        <div className="signup-stamp" aria-hidden="true">
          <Check size={18} strokeWidth={3} />
          <span>READY</span>
        </div>

        <dl className="signup-slip-meta">
          {fullName && (
            <div className="signup-meta-row">
              <dt>OWNER</dt>
              <dd>{fullName}</dd>
            </div>
          )}
          <div className="signup-meta-row">
            <dt>EMAIL</dt>
            <dd className="signup-email">{account.email}</dd>
          </div>
          <div className="signup-meta-row">
            <dt>CURRENCY</dt>
            <dd>PHP (₱)</dd>
          </div>
          <div className="signup-meta-row">
            <dt>STATUS</dt>
            <dd>
              <span className="signup-status-pill">
                <span className="signup-status-dot" aria-hidden="true" />
                Active
              </span>
            </dd>
          </div>
        </dl>

        <div className="signup-slip-divider" aria-hidden="true">
          <span>WHAT’S NEXT</span>
        </div>

        <ol className="signup-steps">
          {nextSteps.map(({ num, text }) => (
            <li key={num}>
              <span className="signup-step-num" aria-hidden="true">{num}</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="signup-actions">
        <a className="primary signup-cta" href="/login">
          Continue to log in <ArrowRight size={19} aria-hidden="true" />
        </a>
        <p className="account-switch">
          Want to look around first? <a href="/">Back to home</a>
        </p>
      </div>
    </section>
  )
}
