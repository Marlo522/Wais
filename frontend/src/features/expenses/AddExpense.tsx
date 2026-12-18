import { useState, type FormEvent } from 'react'
import { authPost } from '../../shared/api/authPost'
import { manilaToday, pesos, type Expense } from './expenses'
import { ExpenseDialog } from './ExpenseDialog'

export function AddExpense({ names, expense, close, saved }: { names: string[], expense?: Expense, close: () => void, saved: (notice: string) => void }) {
  const [choice, setChoice] = useState(() => expense ? String(names.indexOf(expense.category.name)) : names.length ? '' : 'new')
  const [saving, setSaving] = useState(false)
  const [amountInput, setAmountInput] = useState(expense?.amount ?? '')
  const [error, setError] = useState('')
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const data = new FormData(event.currentTarget)
    const description = String(data.get('description')).trim()
    const amount = String(data.get('amount')).trim()
    const newCategory = choice === 'new'
    const categoryName = newCategory ? String(data.get('name')).trim() : names[Number(choice)]
    if (!description) return setError('Enter a description.')
    if (!categoryName) return setError('Enter a category name.')
    if (newCategory && names.some(n => n.toLowerCase() === categoryName.toLowerCase())) return setError('This category already exists.')
    if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || !/[1-9]/.test(amount) || amount.split('.')[0].replace(/^0+/, '').length > 16)
      return setError('Enter a positive peso amount with at most 16 whole digits and two decimal places.')
    setSaving(true)
    setError('')
    try {
      const response = await authPost(expense ? '/api/expenses/' + expense.id : '/api/expenses', { headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenseDate: data.get('expenseDate'), description, amount, categoryName, newCategory }) }, expense ? 'PUT' : 'POST')
      if (response.status === 401) { window.location.replace('/login'); return }
      if (response.status === 400) {
        const problem = await response.json()
        setError(Object.values(problem.errors ?? {}).flat().join(' ') || 'Check your expense details.')
        return
      }
      if (!response.ok) throw new Error()
      const result: Expense = await response.json()
      saved((expense ? 'Expense updated successfully. ' : 'Expense added successfully. ') + 'Saved ' + pesos(result.amount) + ' to ' + result.category.name + '.')
    } catch { setError('Could not confirm the save. Check your expense list before trying again.') }
    finally { setSaving(false) }
  }
  return <ExpenseDialog title={expense ? 'Edit expense' : 'Add expense'} busy={saving} close={close}><form onSubmit={save}><fieldset disabled={saving}>
    <label>Date<input required type="date" name="expenseDate" defaultValue={expense?.expenseDate ?? manilaToday()} min="0001-01-01" max="9999-12-31" /></label>
    <label>Description<input name="description" defaultValue={expense?.description} required maxLength={200} /></label>
    <label>Category<select aria-label="Category" required value={choice} onChange={e => setChoice(e.target.value)}>
      <option value="" disabled>Select a category</option>{names.map((name, i) => <option key={name} value={i}>{name}</option>)}
      <option value="new">Add new category</option></select></label>
    {choice === 'new' && <label>New category name<input name="name" required maxLength={50} /></label>}
    <label>Amount (₱)<input required name="amount" value={amountInput} inputMode="decimal" placeholder="0.00"
      onChange={event => {
        const value = event.target.value
        if (/^\d*(?:\.\d*)?$/.test(value)) setAmountInput(value)
      }} /></label>
    {error && <p role="alert">{error}</p>}
    <div className="dialog-actions"><button type="button" className="secondary-action" onClick={close}>Cancel</button>
      <button className="main-action">{saving ? 'Saving…' : 'Save expense'}</button></div>
  </fieldset></form></ExpenseDialog>
}
