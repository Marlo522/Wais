import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SignupSuccess, type CreatedAccount } from './SignupSuccess'

export function AccountForm({ registering }: { registering: boolean }) {
  const [pending, setPending] = useState(false)
  const [createdAccount, setCreatedAccount] = useState<CreatedAccount | null>(null)
  const [error, setError] = useState('')
  const activeRequest = useRef<AbortController | null>(null)
  useEffect(() => () => activeRequest.current?.abort(), [])
  const title = registering ? 'Sign up' : 'Log in'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    const controller = new AbortController()
    activeRequest.current = controller
    try {
      const email = String(fields.get('email')).trim()
      const firstName = registering ? String(fields.get('firstName')).trim() : ''
      const lastName = registering ? String(fields.get('lastName')).trim() : ''
      const response = await fetch(registering ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email,
          password: fields.get('password'),
          ...(registering ? { firstName, lastName } : {}),
        }),
      })
      if (response.status === 401) setError('Check your email and password and try again.')
      else if (response.status === 409) setError('An account already uses this email.')
      else if (response.status === 400) {
        const problem = await response.json()
        const messages = Object.values(problem.errors ?? {}).flat()
        setError(messages.join(' ') || 'Check the fields and try again.')
      }
      else if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        setError('The account service is unavailable. Please try again later.')
      } else if (registering) {
        setCreatedAccount({ firstName, lastName, email })
      } else {
        window.location.assign('/expenses')
      }
    } catch {
      if (controller.signal.aborted) return
      setError('Couldn’t reach the account service. Please try again.')
    } finally {
      setPending(false)
    }
  }

  if (createdAccount) {
    return <SignupSuccess account={createdAccount} />
  }

  return (
    <section className="account-form" aria-labelledby="form-title">
      <h1 id="form-title" tabIndex={-1}>{registering ? 'Create an account' : 'Welcome back.'}</h1>
      <p className="form-intro">{registering ? 'Set up your Wais expense tracker.' : 'Log in to your Wais expense tracker.'}</p>
      <form onSubmit={submit}>
        {registering && <>
          <label>First name<input name="firstName" autoComplete="given-name" required /></label>
          <label>Last name<input name="lastName" autoComplete="family-name" required /></label>
        </>}
        <label>Email<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" minLength={registering ? 8 : undefined} autoComplete={registering ? 'new-password' : 'current-password'} required /></label>
        {error ? <p role="alert">{error}</p> : null}
        <button className="primary" disabled={pending}>{pending ? 'Please wait…' : title}</button>
      </form>
      <p className="account-switch">{registering ? 'Already have an account? ' : 'New to Wais? '}<a href={registering ? '/login' : '/register'}>{registering ? 'Log in' : 'Sign up'}</a></p>
    </section>
  )
}
