export async function authPost(path: string, options: Omit<RequestInit, 'method'> = {}, method: 'POST' | 'PATCH' | 'PUT' | 'DELETE' = 'POST') {
  const tokenResponse = await fetch('/api/auth/csrf', { signal: options.signal, cache: 'no-store' })
  if (!tokenResponse.ok) throw new Error('Could not prepare the account request.')
  const { requestToken } = await tokenResponse.json()
  const headers = new Headers(options.headers)
  headers.set('X-CSRF-Token', requestToken)
  return fetch(path, { ...options, method, headers })
}
