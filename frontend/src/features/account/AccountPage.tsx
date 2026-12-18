import { useEffect } from 'react'
import { AccountForm } from './AccountForm'
import { AccountPoster } from './AccountPoster'
import { PageLayout } from '../../shared/ui/PageLayout'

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
