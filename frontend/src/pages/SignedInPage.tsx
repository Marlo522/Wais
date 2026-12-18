import { PageLayout } from '../components/PageLayout'
import { useEffect, useState } from 'react'
import { authPost } from '../authPost'
import { ExpenseDashboard } from '../components/ExpenseDashboard'
import { AddExpense } from '../components/AddExpense'
import { SuccessBanner } from '../components/SuccessBanner'
import { LoadState } from '../components/LoadState'
import { ProfilePage, type Profile } from './ProfilePage'
import { ExpensesPage } from './ExpensesPage'
import { useResource } from '../hooks/useResource'
import { isCatalog } from '../expenses'
import '../ledger.css'

function ExpenseContent({ dashboard, firstName }: { dashboard: boolean, firstName: string }) {
  const [revision, setRevision] = useState(0)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const catalog = useResource('/api/categories', revision, isCatalog)
  const names = catalog.data?.map(c => c.name) ?? []
  function changed(message: string) {
    setAdding(false)
    setNotice(message)
    setRevision(n => n + 1)
  }
  return <>
      <div className="ledger-heading page-heading"><div><h1>{dashboard ? 'Hi, ' + firstName : 'All expenses'}</h1>
        {dashboard && <p>Every peso has a story. Here's yours so far.</p>}</div>
        <button disabled={!catalog.data} className="main-action" onClick={() => { setNotice(''); setAdding(true) }}>Add expense</button></div>
      {catalog.failed && <LoadState {...catalog} />}
      {notice && <SuccessBanner message={notice} />}
      {dashboard ? <ExpenseDashboard revision={revision} /> : <ExpensesPage revision={revision} names={names} catalogReady={!!catalog.data} changed={changed} />}
      {adding && <AddExpense names={names} close={() => setAdding(false)} saved={changed} />}
  </>
}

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
