import { useEffect, useState } from 'react'
import type { Profile } from '../pages/ProfilePage'

type Session = { state: 'loading' | 'guest' | 'error' } | { state: 'authenticated', profile: Profile }

export function useSession() {
  const [session, setSession] = useState<Session>({ state: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    async function check() {
      const response = await fetch('/api/me', { signal: controller.signal, cache: 'no-store' })
      if (response.status === 401) { setSession({ state: 'guest' }); return }
      if (!response.ok) throw new Error()
      setSession({ state: 'authenticated', profile: await response.json() })
    }
    check().catch(() => { if (!controller.signal.aborted) setSession({ state: 'error' }) })
    function restored(event: PageTransitionEvent) { if (event.persisted) window.location.reload() }
    window.addEventListener('pageshow', restored)
    return () => { controller.abort(); window.removeEventListener('pageshow', restored) }
  }, [])
  return session
}
