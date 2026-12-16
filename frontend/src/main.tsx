import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-mono/400.css'
import './style.css'
import { Header } from './components/Header'
import { LandingPage } from './pages/LandingPage'
import { AccountPage } from './pages/AccountPage'

const path = window.location.pathname.replace(/\/$/, '')
const accountPage = path === '/login' || path === '/register'
createRoot(document.getElementById('root')!).render(
  accountPage ? <AccountPage initialRegistering={path === '/register'} /> : <><Header /><LandingPage /></>,
)