import { BrandMark } from '../../components/Brand'

export function SignInPreview() {
  return (
    <aside className="sign-in-preview hidden flex-col justify-center gap-7 overflow-hidden rounded-2xl px-8 py-10 text-white lg:flex" aria-hidden="true">
      <div className="preview-illustration">
        <div className="preview-card preview-overview">
          <p className="preview-card-title">Weekly progress</p>
          <div className="flex items-center gap-3.5">
            <div className="preview-ring" />
            <div className="grid gap-0.5">
              <strong className="text-xl font-semibold leading-none">75%</strong>
              <span className="text-muted">Tasks completed</span>
            </div>
          </div>
        </div>
        <div className="preview-card preview-today">
          <p className="preview-card-title">Today’s tasks</p>
          <p className="preview-task"><span className="preview-task-check">✓</span> Plan the week</p>
          <p className="preview-task"><span className="preview-task-check">✓</span> Review priorities</p>
          <p className="preview-task"><span className="preview-task-check preview-task-open" /> Update task list</p>
        </div>
        <div className="preview-card preview-goal">
          <p className="preview-card-title">Weekly goal</p>
          <p className="leading-none"><strong className="text-xl font-semibold">6 of 8</strong> <span className="text-muted">tasks</span></p>
          <div className="preview-meter"><span /></div>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
        <BrandMark />
        <p className="text-2xl font-semibold tracking-tight xl:text-[1.75rem]">Keep track of what matters</p>
        <p className="max-w-xs text-sm leading-relaxed text-teal-50/75">Organize your tasks and see what you’ve finished and what’s still ahead.</p>
      </div>
    </aside>
  )
}
