import type { ReactNode } from 'react'
import { CircleUserRound, LayoutDashboard, List, LogIn, ReceiptText, UserPlus } from 'lucide-react'

const publicLinks = [
  { href: '/#features', label: 'Features', icon: List },
  { href: '/login', label: 'Log in', icon: LogIn },
  { href: '/register', label: 'Sign up', icon: UserPlus },
]
const accountLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses', icon: ReceiptText },
  { href: '/profile', label: 'Profile', icon: CircleUserRound },
]

export function PageLayout({ children, signedIn = false, path }: {
  children: ReactNode
  signedIn?: boolean
  path?: string
}) {
  return <div className={'page-layout' + (signedIn ? ' ledger-app' : '')}>
    <header className="sidebar">
      <a className="brand" href={signedIn ? '/dashboard' : '/'} aria-label={signedIn ? 'Wais dashboard' : 'Wais home'}>
        w<span className="brand-rest">ais</span><span>.</span>
      </a>
      <nav aria-label="Main navigation">
        {(signedIn ? accountLinks : publicLinks).map(({ href, label, icon: Icon }) =>
          <a key={href} href={href} aria-current={path === href ? 'page' : undefined} title={label}>
            <Icon size={19} aria-hidden="true" /><span>{label}</span>
          </a>)}
      </nav>
    </header>
    <div className="page-column">
      {children}
      <footer className="site-footer"><small>© {new Date().getFullYear()} Wais</small></footer>
    </div>
  </div>
}
