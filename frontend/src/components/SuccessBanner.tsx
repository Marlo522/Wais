import { CircleCheck } from 'lucide-react'

export function SuccessBanner({ message }: { message: string }) {
  return <div role="status" className="success-banner">
    <CircleCheck aria-hidden="true" size={20} /><span>{message}</span>
  </div>
}
