import { useEffect, useState } from 'react'

export function SignedInPage() {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Expenses | Wais'
    async function loadAccount() {
      const response = await fetch('/api/me')
      if (response.status === 401) {
        window.location.replace('/login')
        return
      }
      if (!response.ok) throw new Error()
      setName((await response.json()).displayName)
    }
    loadAccount().catch(() => setError('Could not load your account. Refresh to try again.'))
  }, [])

  async function logout() {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok && response.status !== 401) throw new Error()
      window.location.replace('/login')
    } catch {
      setError('Could not sign out. Please try again.')
    }
  }

  return <main className="wrap py-12">
    <a className="brand" href="/">wais<span>.</span></a>
    {name && <>
      <h1 className="my-6 text-3xl">Welcome, {name}.</h1>
      <button className="outline-btn" onClick={logout}>Sign out</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </main>
}
