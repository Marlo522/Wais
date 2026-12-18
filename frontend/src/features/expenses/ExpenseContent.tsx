import { useState } from 'react'
import { useResource } from '../../shared/api/useResource'
import { LoadState } from '../../shared/ui/LoadState'
import { SuccessBanner } from '../../shared/ui/SuccessBanner'
import { AddExpense } from './AddExpense'
import { ExpenseDashboard } from './ExpenseDashboard'
import { ExpensesPage } from './ExpensesPage'
import { isCatalog } from './expenses'

export function ExpenseContent({ dashboard, firstName }: { dashboard: boolean, firstName: string }) {
  const [revision, setRevision] = useState(0)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const catalog = useResource('/api/categories', revision, isCatalog)
  const names = catalog.data?.map(c => c.name) ?? []
  function changed(message: string) {
    setAdding(false)
    setNotice(message)
    setRevision(n => n + 1)
  }
  return <>
      <div className="ledger-heading page-heading"><div><h1>{dashboard ? 'Hi, ' + firstName : 'All expenses'}</h1>
        {dashboard && <p>Every peso has a story. Here's yours so far.</p>}</div>
        <button disabled={!catalog.data} className="main-action" onClick={() => { setNotice(''); setAdding(true) }}>Add expense</button></div>
      {catalog.failed && <LoadState {...catalog} />}
      {notice && <SuccessBanner message={notice} />}
      {dashboard ? <ExpenseDashboard revision={revision} /> : <ExpensesPage revision={revision} names={names} catalogReady={!!catalog.data} changed={changed} />}
      {adding && <AddExpense names={names} close={() => setAdding(false)} saved={changed} />}
  </>
}
