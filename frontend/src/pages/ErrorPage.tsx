import { PageLayout } from '../components/PageLayout'
import { useEffect } from 'react'
import { ArrowRight, FileQuestion, RefreshCw } from 'lucide-react'

export function ErrorPage({ missing }: { missing: boolean }) {
  const title = missing ? 'Page not found' : 'Couldn’t check your session'
  useEffect(() => { document.title = title + ' | Wais' }, [title])
  return <PageLayout><main className="route-error ledger-wrap">
    {missing && <p className="error-code"><FileQuestion size={20} aria-hidden="true" />404</p>}
    <h1>{title}</h1>
    <p>{missing ? 'Check the address or head back to Wais.' : 'Check your connection and try again.'}</p>
    {missing ? <a className="main-action" href="/">Back to Wais <ArrowRight size={16} aria-hidden="true" /></a>
      : <button className="main-action" onClick={() => window.location.reload()}><RefreshCw size={16} aria-hidden="true" />Try again</button>}
  </main></PageLayout>
}
