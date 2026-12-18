import { LogOut } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { SuccessBanner } from '../components/SuccessBanner'
import { authPost } from '../authPost'

export type Profile = { firstName: string, lastName: string, email: string, displayName: string }

export function ProfilePage({ profile, logout }: { profile: Profile, logout: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(''), [notice, setNotice] = useState('')
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (field: string) => String(data.get(field) ?? '')
    setError('')
    setNotice('')
    if (value('newPassword') !== value('confirmPassword')) { setError('Passwords must match.'); return }
    setBusy(true)
    try {
      const response = await authPost('/api/me', { headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName: value('firstName').trim(), lastName: value('lastName').trim(),
          email: value('email').trim(), currentPassword: value('currentPassword'),
          newPassword: value('newPassword') || null, confirmPassword: value('confirmPassword') || null }) }, 'PATCH')
      if (response.status === 401) { window.location.replace('/login'); return }
      if (response.status === 429) { setError('Too many attempts. Try again in a minute.'); return }
      if (!response.ok) {
        const problem = await response.json()
        setError(Object.values(problem.errors ?? {}).flat().join(' ') || problem.title || 'Could not save changes.')
        return
      }
      const updated: Profile = await response.json()
      for (const field of ['firstName', 'lastName', 'email'] as const)
        (form.elements.namedItem(field) as HTMLInputElement).value = updated[field]
      for (const field of ['currentPassword', 'newPassword', 'confirmPassword'])
        (form.elements.namedItem(field) as HTMLInputElement).value = ''
      setNotice('Profile updated successfully.')
    } catch { setError('Could not confirm the update. Reload your profile to check your changes.') }
    finally { setBusy(false) }
  }
  return <section className="profile-page"><h1>Profile</h1>
    <form onSubmit={save}><fieldset disabled={busy}>
      <legend>Account details</legend>
      <div className="profile-names">
        <label>First name<input name="firstName" autoComplete="given-name" defaultValue={profile.firstName} maxLength={100} required /></label>
        <label>Last name<input name="lastName" autoComplete="family-name" defaultValue={profile.lastName} maxLength={100} required /></label>
      </div>
      <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={profile.email} maxLength={256} required /></label>
      <details><summary>Change password</summary><div className="password-fields">
        <p>Use 8–128 characters with uppercase and lowercase letters, a number, and a special character.</p>
        <label>New password<input name="newPassword" type="password" autoComplete="new-password" /></label>
        <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" /></label>
      </div></details>
      <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
      {error && <p role="alert">{error}</p>}{notice && <SuccessBanner message={notice} />}
      <button className="main-action">{busy ? 'Saving…' : 'Save changes'}</button>
    </fieldset></form>
    <button className="secondary-action" onClick={logout}><LogOut size={17} aria-hidden="true" />Sign out</button>
  </section>
}
