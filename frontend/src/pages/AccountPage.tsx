import { useEffect } from 'react'
import { AccountForm } from '../components/AccountForm'
import { AccountPoster } from '../components/AccountPoster'
import { PageLayout } from '../components/PageLayout'

export function AccountPage({ registering }: { registering: boolean }) {
  useEffect(() => {
    document.title = (registering ? 'Sign up' : 'Log in') + ' | Wais'
  }, [registering])

  return (
    <PageLayout path={registering ? '/register' : '/login'}>
      <main className="account" data-mode={registering ? 'register' : 'login'}>
        <AccountPoster />
        <div className="account-form-half">
          <AccountForm registering={registering} />
        </div>
      </main>
    </PageLayout>
  )
}
