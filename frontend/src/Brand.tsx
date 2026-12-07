export function BrandMark() {
  return <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent text-lg font-semibold text-white">✓</span>
}

export function Brand() {
  return (
    <div className="flex items-center gap-3 font-semibold tracking-tight text-ink">
      <BrandMark />
      <span>Personal Tracker</span>
    </div>
  )
}
