import { ArrowRight } from 'lucide-react'
import { Features } from '../components/Features'
import { Receipt } from '../components/Receipt'

export function LandingPage() {
  return (
    <main id="top">
      <section className="hero"><div className="wrap hero-layout">
        <div className="intro">
          <p className="kicker"><span/> Your reliable expense tracker</p>
          <h1>Know where<br/>your <em>pesos</em> go.</h1>
          <p className="lead">From a jeepney ride to the weekly palengke run, keep track of what you spend with Wais.</p>
          <a className="primary" href="/login">Track now <ArrowRight size={19} aria-hidden="true" /></a>
        </div>
        <Receipt/>
      </div></section>
      <Features />
    </main>
  )
}
