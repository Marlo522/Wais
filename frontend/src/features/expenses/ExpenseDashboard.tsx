import { useState } from 'react'
import { useResource } from '../../shared/api/useResource'
import { displayDate, periodQuery, periods, pesos, type Period, type Summary } from './expenses'
import { LoadState } from '../../shared/ui/LoadState'

export function ExpenseDashboard({ revision }: { revision: number }) {
  const [period, setPeriod] = useState<Period>('This month')
  const summary = useResource<Summary>('/api/expenses?view=summary&' + periodQuery(period), revision)
  const recent = useResource<Summary>('/api/expenses?view=rows&limit=5', revision)
  const label = period.toLowerCase()
  return <>
    <section className="spending-card" aria-label="Spending summary">
      <div className="spending-total">
        <div className="period-options" aria-label="Summary period">{periods.map(p =>
          <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p)}>{p}</button>)}</div>
        <h2>Total spent {label}</h2>
        {summary.data ? <strong className="big-money">{pesos(summary.data.total)}</strong> : <LoadState {...summary} />}
      </div>
      <div className="breakdown"><h2 className="sr-only">Category breakdown</h2>
        {summary.data && (summary.data.subtotals.length ? <ul>{summary.data.subtotals.map(s =>
          <li key={s.category.id}><div><span>{s.category.name}</span><b>{pesos(s.amount)}</b></div>
            <div className="bar-track"><span style={{width: Number(s.amount) / Number(summary.data!.total) * 100 + '%'}} /></div></li>)}</ul>
          : <p>No expenses {label}.</p>)}
      </div>
    </section>
    <section className="recent"><div className="ledger-heading"><h2>Recent expenses</h2>
      <a className="text-action" href="/expenses">See all expenses</a></div>
      {recent.data ? recent.data.expenses.length ? <ul className="recent-list">{recent.data.expenses.map(e =>
        <li key={e.id}><div><strong>{e.description}</strong><small><time dateTime={e.expenseDate}>{displayDate(e.expenseDate, true)}</time>, {e.category.name}</small></div>
          <b>{pesos(e.amount)}</b></li>)}</ul> : <p>Add your first expense.</p> : <LoadState {...recent} />}
    </section>
  </>
}
