import { useEffect } from 'react'
import { useSession } from '../features/account/useSession'
import { ErrorPage } from './ErrorPage'
import { PageLayout } from '../shared/ui/PageLayout'
import { LandingPage } from '../features/landing/LandingPage'
import { AccountPage } from '../features/account/AccountPage'
import { SignedInPage } from './SignedInPage'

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

export function App() {
  return knownPage ? <SessionRoute /> : <ErrorPage missing />
}
