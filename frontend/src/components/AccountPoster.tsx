import { PhilippinePeso } from 'lucide-react'

export function AccountPoster() {
  return (
    <aside className="account-poster" aria-label="About Wais">
      <h2>Every peso<br />has a story<span>.</span></h2>
      <p>From the morning commute to market day, keep your daily spending in one place.</p>
      <div className="ledger-art" aria-hidden="true">
        <div className="ledger-cover"><span>wais.</span></div>
        <div className="ledger-coin"><PhilippinePeso size={36} /></div>
      </div>
    </aside>
  )
}
