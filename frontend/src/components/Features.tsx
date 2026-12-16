import { ArrowDown, ChartNoAxesColumnIncreasing, ListFilter, ReceiptText } from 'lucide-react'

const features = [
  { Icon: ReceiptText, title: 'Record an expense', text: 'Keep the date, description, category, and peso amount together.' },
  { Icon: ListFilter, title: 'Filter your spending', text: 'Pick a month, a category, or both to find the entries you need.' },
  { Icon: ChartNoAxesColumnIncreasing, title: 'See the breakdown', text: 'See your total and each category’s share for the expenses in view.' },
]

export function Features() {
  return (
    <section className="features wrap" id="features"><div className="section-head"><h2>Inside the tracker</h2><ArrowDown aria-hidden="true"/></div>
        <div className="feature-grid">{features.map(({ Icon, title, text }) => <article key={title}><div className="icon-tile"><Icon size={24}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
  )
}
