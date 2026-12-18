import { useEffect } from 'react'
import { useSession } from './hooks/useSession'
import { ErrorPage } from './pages/ErrorPage'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './style.css'
import { PageLayout } from './components/PageLayout'
import { LandingPage } from './pages/LandingPage'
import { AccountPage } from './pages/AccountPage'
import { SignedInPage } from './pages/SignedInPage'

const path = window.location.pathname.replace(/\/$/, '') || '/'
const protectedPage = path === '/dashboard' || path === '/expenses' || path === '/profile'
const signup = path === '/register' || path === '/signup'
const knownPage = protectedPage || signup || path === '/' || path === '/login'

function SessionRoute() {
  const session = useSession()
  const redirect = session.state === 'authenticated' && !protectedPage ? '/dashboard'
    : session.state === 'guest' && protectedPage ? '/login' : null
  useEffect(() => { if (redirect) window.location.replace(redirect) }, [redirect])
  if (session.state === 'error') return <ErrorPage missing={false} />
  if (session.state === 'loading' || redirect) return <main className="ledger-wrap"><p role="status">Loading...</p></main>
  if (protectedPage && session.state === 'authenticated') return <SignedInPage path={path} profile={session.profile} />
  return path === '/' ? <PageLayout><LandingPage /></PageLayout> : <AccountPage registering={signup} />
}

createRoot(document.getElementById('root')!).render(knownPage ? <SessionRoute /> : <ErrorPage missing />)
