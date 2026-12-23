// Label + input + error message, used by every form.
export const inputClass =
  'mt-1 w-full min-h-11 rounded-lg border border-ink/20 bg-white px-3 py-2 focus:border-sumac'

export default function FormField({ label, error, as = 'input', children, ...props }) {
  const Tag = as
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {children ?? <Tag {...props} className={inputClass} aria-invalid={Boolean(error)} />}
      {error && <span className="text-sm text-sumac">{error}</span>}
    </label>
  )
}
