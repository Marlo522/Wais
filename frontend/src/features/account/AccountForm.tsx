import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SignupSuccess, type CreatedAccount } from './SignupSuccess'
import { authPost } from '../../shared/api/authPost'

const passwordHelp = 'Use 8 to 128 characters with at least one uppercase letter, one lowercase letter, one number, and one special character (such as ! or #).'
const passwordPattern = String.raw`(?=[\s\S]*\p{Lu})(?=[\s\S]*\p{Ll})(?=[\s\S]*\p{Nd})(?=[\s\S]*[\p{P}\p{S}])[\s\S]{8,128}`

export function AccountForm({ registering }: { registering: boolean }) {
  const [pending, setPending] = useState(false)
  const [createdAccount, setCreatedAccount] = useState<CreatedAccount | null>(null)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ Password?: string[], ConfirmPassword?: string[] }>({})
  const activeRequest = useRef<AbortController | null>(null)
  useEffect(() => () => activeRequest.current?.abort(), [])
  const title = registering ? 'Sign up' : 'Log in'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    if (registering && fields.get('password') !== fields.get('confirmPassword')) {
      setFieldErrors({ ConfirmPassword: ['Passwords must match.'] })
      return
    }
    setFieldErrors({})
    setPending(true)
    setError('')
    const controller = new AbortController()
    activeRequest.current = controller
    try {
      const email = String(fields.get('email')).trim()
      const firstName = registering ? String(fields.get('firstName')).trim() : ''
      const lastName = registering ? String(fields.get('lastName')).trim() : ''
      const response = await authPost(registering ? '/api/auth/register' : '/api/auth/login', {
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email,
          password: fields.get('password'),
          ...(registering ? { firstName, lastName, confirmPassword: fields.get('confirmPassword') } : {}),
        }),
      })
      if (response.status === 401) setError('Check your email and password and try again.')
      else if (response.status === 409) setError('An account already uses this email.')
      else if (response.status === 429) setError('Too many attempts. Wait a minute and try again.')
      else if (response.status === 400) {
        const problem = await response.json()
        const { Password, ConfirmPassword, ...other } = problem.errors ?? {}
        if (registering) setFieldErrors({ Password, ConfirmPassword })
        const messages = Object.values(registering ? other : problem.errors ?? {}).flat()
        setError(messages.join(' ') || (registering && (Password || ConfirmPassword) ? '' : 'Check the fields and try again.'))
      }
      else if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        setError('The account service is unavailable. Please try again later.')
      } else if (registering) {
        setCreatedAccount({ firstName, lastName, email })
      } else {
        window.location.assign('/dashboard')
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
      <form onSubmit={submit} onInvalid={event => {
        const input = event.target
        if (!registering || !(input instanceof HTMLInputElement)) return
        if (input.name === 'password' || input.name === 'confirmPassword') {
          event.preventDefault()
          const field = input.name === 'password' ? 'Password' : 'ConfirmPassword'
          const message = input.validity.valueMissing
            ? (field === 'Password' ? 'Enter a password.' : 'Enter your password again.')
            : 'Your password must meet the requirements above.'
          setFieldErrors(current => ({ ...current, [field]: [message] }))
        }
      }}>
        {registering && <>
          <label>First name<input name="firstName" autoComplete="given-name" required /></label>
          <label>Last name<input name="lastName" autoComplete="family-name" required /></label>
        </>}
        <label>Email<input type="email" name="email" autoComplete="email" required /></label>
        <div className="password-field">
          <label>Password<input type="password" name="password" aria-describedby={registering ? 'password-help password-error' : undefined} aria-invalid={fieldErrors.Password ? true : undefined} pattern={registering ? passwordPattern : undefined} placeholder={registering ? ' ' : undefined} autoComplete={registering ? 'new-password' : 'current-password'} onInput={() => setFieldErrors({})} required /></label>
          {registering && <>
            <small id="password-help">{passwordHelp}</small>
            <small id="password-error" aria-live="polite">{fieldErrors.Password?.join(' ')}</small>
          </>}
        </div>
        {registering && <>
          <div className="password-field">
            <label>Confirm password<input type="password" name="confirmPassword" aria-describedby="confirmation-error" aria-invalid={fieldErrors.ConfirmPassword ? true : undefined} autoComplete="new-password" onInput={() => setFieldErrors(current => ({ Password: current.Password }))} required /></label>
            <small id="confirmation-error" aria-live="polite">{fieldErrors.ConfirmPassword?.join(' ')}</small>
          </div>
        </>}
        {error ? <p role="alert">{error}</p> : null}
        <button className="primary" disabled={pending}>{pending ? 'Please wait…' : title}</button>
      </form>
      <p className="account-switch">{registering ? 'Already have an account? ' : 'New to Wais? '}<a href={registering ? '/login' : '/register'}>{registering ? 'Log in' : 'Sign up'}</a></p>
    </section>
  )
}
