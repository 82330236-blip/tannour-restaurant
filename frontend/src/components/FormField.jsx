// Label + input + error message, used by every form.
export const inputClass =
  'mt-1 w-full rounded-lg border border-sand bg-white px-3 py-2 outline-none focus:border-ember focus:ring-2 focus:ring-ember/20'

export default function FormField({ label, error, as = 'input', children, ...props }) {
  const Tag = as
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {children ?? <Tag {...props} className={inputClass} aria-invalid={Boolean(error)} />}
      {error && <span className="text-sm text-ember">{error}</span>}
    </label>
  )
}
