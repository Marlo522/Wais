import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AccountForm } from '../components/AccountForm'
import { AccountPoster } from '../components/AccountPoster'
import { Header } from '../components/Header'

export function AccountPage({ initialRegistering }: { initialRegistering: boolean }) {
  const [registering, setRegistering] = useState(initialRegistering)
  const previousMode = useRef(initialRegistering)

  useEffect(() => {
    function syncLocation() {
      setRegistering(window.location.pathname.replace(/\/$/, '') === '/register')
    }
    window.addEventListener('popstate', syncLocation)
    return () => window.removeEventListener('popstate', syncLocation)
  }, [])

  useEffect(() => {
    document.title = (registering ? 'Sign up' : 'Log in') + ' | Wais'
    if (previousMode.current !== registering) {
      document.getElementById('form-title')?.focus({ preventScroll: true })
      previousMode.current = registering
    }
  }, [registering])

  function navigate(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest('a') : null
    const path = link?.getAttribute('href')
    if (path !== '/login' && path !== '/register') return
    event.preventDefault()
    if (registering === (path === '/register')) return
    window.history.pushState(null, '', path)
    setRegistering(path === '/register')
  }

  return (
    <div onClick={navigate}>
      <Header />
      <main className="account" data-mode={registering ? 'register' : 'login'}>
        <AccountPoster />
        <div className="account-form-half">
          <AccountForm key={String(registering)} registering={registering} />
        </div>
      </main>
    </div>
  )
}