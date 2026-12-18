import { useEffect, useState } from 'react'

export function useResource<T>(url: string, revision = 0, validate?: (value: unknown) => value is T) {
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([url, revision, attempt])
  const [result, setResult] = useState<{key: string, data?: T, failed?: boolean}>()
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      const response = await fetch(url, { signal: controller.signal })
      if (response.status === 401) window.location.replace('/login')
      if (!response.ok) throw new Error()
      const data: T = await response.json()
      if (validate && !validate(data)) throw new Error('Unexpected response format')
      if (!controller.signal.aborted) setResult({ key, data })
    }
    load().catch(() => { if (!controller.signal.aborted) setResult({ key, failed: true }) })
    return () => controller.abort()
  }, [url, key, validate])
  return { data: result?.key === key ? result.data : undefined,
    failed: result?.key === key && result.failed, retry: () => setAttempt(n => n + 1) }
}
