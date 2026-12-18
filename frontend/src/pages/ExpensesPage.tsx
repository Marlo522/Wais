import { useEffect, useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { authPost } from '../authPost'
import { displayDate, pesos, type Expense, type Summary } from '../expenses'
import { useResource } from '../hooks/useResource'
import { AddExpense } from '../components/AddExpense'
import { ExpenseDialog } from '../components/ExpenseDialog'
import { LoadState } from '../components/LoadState'

export function ExpensesPage({ revision, names, catalogReady, changed }: { revision: number, names: string[], catalogReady: boolean, changed: (notice: string) => void }) {
  const [from, setFrom] = useState(''), [to, setTo] = useState(''), [category, setCategory] = useState('')
  const [month, setMonth] = useState('')
  const [archived, setArchived] = useState(false)
  const [editing, setEditing] = useState<Expense>()
  const [selected, setSelected] = useState<Expense>()
  const [deleting, setDeleting] = useState(false), [error, setError] = useState('')
  const tableRegion = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (catalogReady && category && !names.includes(category)) setCategory('')
  }, [catalogReady, category, names])
  const filters = new URLSearchParams()
  if (from) filters.set('from', from)
  if (to) filters.set('to', to)
  if (category) filters.set('categoryName', category)
  const hasFilters = filters.size > 0
  if (archived) filters.set('archived', 'true')
  const pageSize = 25
  const pageKey = JSON.stringify([filters.toString(), revision])
  const [pagination, setPagination] = useState({ key: pageKey, index: 0 })
  if (pagination.key !== pageKey) setPagination({ key: pageKey, index: 0 })
  const page = pagination.key === pageKey ? pagination.index : 0
  filters.set('limit', String(pageSize))
  filters.set('offset', String(page * pageSize))
  const list = useResource<Summary>('/api/expenses?' + filters, revision)
  function selectMonth(value: string) {
    setMonth(value)
    setFrom(value && value + '-01')
    if (!value) { setTo(''); return }
    const end = new Date(value + '-01T00:00:00Z')
    end.setUTCMonth(end.getUTCMonth() + 1, 0)
    setTo(end.toISOString().slice(0, 10))
  }
  function clear() { selectMonth(''); setCategory('') }
  async function changeArchiveState() {
    if (!selected || deleting) return
    setDeleting(true)
    setError('')
    try {
      const response = await authPost('/api/expenses/' + selected.id + (archived ? '/restore' : ''), {}, archived ? 'POST' : 'DELETE')
      if (response.status === 401) { window.location.replace('/login'); return }
      if (!response.ok) throw new Error()
      setSelected(undefined)
      changed(archived ? 'Expense restored.' : 'Expense deleted.')
      requestAnimationFrame(() => tableRegion.current?.focus())
    } catch { setError('Could not confirm the change. Close this dialog and refresh to check your list.') }
    finally { setDeleting(false) }
  }
  return <>
    <div className="expense-views" role="group" aria-label="Expense view">
      <button aria-pressed={!archived} onClick={() => { if (archived) { clear(); setArchived(false) } }}>Active expenses</button>
      <button aria-pressed={archived} onClick={() => { if (!archived) { clear(); setArchived(true) } }}>Deleted expenses</button>
    </div>
    <div className="filter-row">
      <label>Month<input type="month" min="0001-01" max="9999-12" value={month} onChange={e => selectMonth(e.target.value)} /></label>
      <label>From date<input type="date" max={to || '9999-12-31'} value={from} onChange={e => { setMonth(''); setFrom(e.target.value) }} /></label>
      <label>To date<input type="date" min={from || '0001-01-01'} value={to} onChange={e => { setMonth(''); setTo(e.target.value) }} /></label>
      <label>Category<select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>{names.map(n => <option key={n}>{n}</option>)}</select></label>
      <button className="text-action" onClick={clear}>Clear filters</button>
    </div>
    <div ref={tableRegion} tabIndex={-1} role="region" aria-label="Filtered expenses">
      {from && to && from > to ? <p role="alert">To date must be on or after From date.</p> : !list.data ? <LoadState {...list} /> : <>
        {!archived && <div className="filtered-summary"><span>Total spent <b>{pesos(list.data.total)}</b></span>
          {list.data.subtotals.map(s => <span key={s.category.id}>{s.category.name} <b>{pesos(s.amount)}</b></span>)}</div>}
        {list.data.expenses.length ? <div className="ledger-scroll"><table><thead><tr>
          <th>Date</th><th>Description</th><th>Category</th><th className="amount">Amount</th><th><span className="sr-only">Actions</span></th>
        </tr></thead><tbody>{list.data.expenses.map(e => <tr key={e.id}>
          <td>{displayDate(e.expenseDate)}</td><td><strong>{e.description}</strong></td><td>{e.category.name}</td><td className="amount">{pesos(e.amount)}</td>
          <td>{archived ? <button className="text-action" aria-label={'Restore ' + e.description} onClick={() => { setError(''); setSelected(e) }}>Restore</button> : <div className="row-actions">
            <button disabled={!catalogReady} className="delete-action" aria-label={'Edit ' + e.description} onClick={() => setEditing(e)}><Pencil size={16} /></button>
            <button aria-label={'Delete ' + e.description} className="delete-action" onClick={() => { setError(''); setSelected(e) }}><Trash2 size={16} /></button></div>}</td>
        </tr>)}</tbody></table></div> : <p className="ledger-empty">{page > 0 ? 'No expenses on this page.' : hasFilters ? 'No expenses match these filters. Try clearing the filters.' : archived ? 'No deleted expenses.' : 'Add your first expense.'}</p>}
        {(page > 0 || list.data.hasMore) && <nav aria-label="Expense pages">
          <button className="text-action" disabled={page === 0} onClick={() => setPagination({ key: pageKey, index: page - 1 })}>Previous</button>
          <span aria-live="polite"> Page {page + 1} </span>
          <button className="text-action" disabled={!list.data.hasMore} onClick={() => setPagination({ key: pageKey, index: page + 1 })}>Next</button>
        </nav>}
      </>}
    </div>
    {editing && <AddExpense names={names} expense={editing} close={() => setEditing(undefined)} saved={message => { setEditing(undefined); changed(message) }} />}
    {selected && <ExpenseDialog title={archived ? 'Restore expense?' : 'Delete expense?'} busy={deleting} close={() => setSelected(undefined)}>
      <p><strong>{selected.description}</strong><br />{displayDate(selected.expenseDate)} · {pesos(selected.amount)}</p>
      <p>{archived ? 'This expense will count toward your spending again.' : 'You can restore this from Deleted expenses.'}</p>
      {error && <p role="alert">{error}</p>}
      <div className="dialog-actions"><button disabled={deleting} className="secondary-action" onClick={() => setSelected(undefined)}>Cancel</button>
        <button disabled={deleting} className="main-action" onClick={changeArchiveState}>{deleting ? 'Saving...' : archived ? 'Restore expense' : 'Delete expense'}</button></div>
    </ExpenseDialog>}
  </>
}
