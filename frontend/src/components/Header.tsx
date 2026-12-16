export function Header() {
  return (
    <header>
      <nav className="wrap flex items-center justify-between" aria-label="Main navigation">
        <a className="brand" href="/" aria-label="Wais home">wais<span>.</span></a>
        <div className="flex items-center gap-3 sm:gap-9">
          <a className="nav-link" href="/#features">Features</a>
          <a className="nav-link" href="/login">Log in</a>
          <a className="outline-btn" href="/register">Sign up</a>
        </div>
      </nav>
    </header>
  )
}
