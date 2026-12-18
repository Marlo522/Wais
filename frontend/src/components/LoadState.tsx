export function LoadState({ failed, retry }: { failed?: boolean, retry: () => void }) {
  return failed ? <p role="alert">Could not load this section. <button className="text-action" onClick={retry}>Retry</button></p>
    : <p role="status">Loading…</p>
}
