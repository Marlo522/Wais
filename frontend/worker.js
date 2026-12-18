export default {
  async fetch(request, env) {
    const incoming = new URL(request.url)
    if (!incoming.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    if (incoming.protocol !== 'https:') {
      incoming.protocol = 'https:'
      return Response.redirect(incoming, 308)
    }
    if (!env.API_ORIGIN || !env.WAIS_PROXY_SECRET) {
      return new Response('API connection is not configured.', { status: 503 })
    }

    const upstream = new URL(env.API_ORIGIN)
    if (upstream.protocol !== 'https:') return new Response(null, { status: 503 })
    upstream.pathname = incoming.pathname
    upstream.search = incoming.search
    const forwarded = new Request(upstream, request)
    forwarded.headers.delete('Host')
    forwarded.headers.set('X-Wais-Proxy', env.WAIS_PROXY_SECRET)
    forwarded.headers.set('X-Wais-Client', request.headers.get('CF-Connecting-IP') ?? '')
    const response = await fetch(forwarded, { redirect: 'manual', cache: 'no-store' })
    const result = new Response(response.body, response)
    result.headers.set('Cache-Control', 'private, no-store')
    return result
  },
}
