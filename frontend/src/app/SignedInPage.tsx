import { useEffect, useState } from 'react'
import { ProfilePage } from '../features/account/ProfilePage'
import type { Profile } from '../features/account/profile'
import { ExpenseContent } from '../features/expenses/ExpenseContent'
import { authPost } from '../shared/api/authPost'
import { PageLayout } from '../shared/ui/PageLayout'
import '../styles/ledger.css'

const pages = { '/dashboard': 'Dashboard', '/expenses': 'Expenses', '/profile': 'Profile' }
export function SignedInPage({ path, profile }: { path: keyof typeof pages, profile: Profile }) {
  const [error, setError] = useState('')
  useEffect(() => { document.title = pages[path] + ' | Wais' }, [path])
  async function logout() {
    try {
      const response = await authPost('/api/auth/logout')
      if (!response.ok && response.status !== 401) throw new Error()
      window.location.replace('/login')
    } catch { setError('Could not sign out. Please try again.') }
  }
  return <PageLayout signedIn path={path}><main className="ledger-wrap">
    {error && <p role="alert">{error}</p>}
    {path === '/profile'
      ? <ProfilePage profile={profile} logout={logout} />
      : <ExpenseContent dashboard={path === '/dashboard'} firstName={profile.firstName} />}
  </main></PageLayout>
}
