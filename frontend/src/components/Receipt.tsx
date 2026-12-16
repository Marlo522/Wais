import { PhilippinePeso } from 'lucide-react'

const bills = [
  { name: 'Meralco', cents: 185050 },
  { name: 'Maynilad', cents: 42500 },
  { name: 'Internet', cents: 149900 },
]
const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const amount = (cents: number) => currency.format(cents / 100)
const total = bills.reduce((sum, bill) => sum + bill.cents, 0)
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Manila',
})

export function Receipt() {
  const today = dateFormat.format(new Date())
  return (
    <figure className="poster" aria-label={`Sample expense receipt for ${today}`}>
      <figcaption className="poster-label">WAIS / DAILY RECORD</figcaption>
      <div className="receipt">
        <div className="receipt-brand">wais<span>.</span></div>
        <div className="receipt-meta">SPENDING RECEIPT<br />{today.toUpperCase()}</div>
        <div className="items">
          {bills.map(bill => <div key={bill.name}><span>{bill.name}</span><span>{amount(bill.cents)}</span></div>)}
        </div>
        <div className="receipt-total"><span>Total</span><strong>{amount(total)}</strong></div>
        <div className="barcode" aria-hidden="true"><span>WAIS</span></div>
      </div>
      <span aria-hidden="true" className="peso-stamp"><PhilippinePeso size={43} /></span>
    </figure>
  )
}
