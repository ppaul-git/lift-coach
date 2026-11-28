import type { ButtonHTMLAttributes, ReactNode } from 'react';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Button({
  variant = 'primary', size = 'md', className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'md' | 'lg' | 'xl' }) {
  return (
    <button
      {...rest}
      className={cx(
        'rounded-2xl font-semibold transition active:scale-[0.97] disabled:opacity-40 select-none',
        size === 'md' && 'px-4 py-3 text-base',
        size === 'lg' && 'px-5 py-4 text-lg',
        size === 'xl' && 'px-6 py-6 text-2xl',
        variant === 'primary' && 'bg-accent text-accent-ink',
        variant === 'secondary' && 'bg-surface-2 text-ink border border-line',
        variant === 'ghost' && 'text-muted',
        variant === 'danger' && 'bg-bad/15 text-bad border border-bad/30',
        className,
      )}
    />
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-3xl bg-surface border border-line p-4', className)}>{children}</div>;
}

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2">
      <div className="text-sm font-medium text-ink">{children}</div>
      {hint && <div className="text-xs text-muted mt-0.5">{hint}</div>}
    </div>
  );
}

export function NumberField({
  label, value, onChange, unit, step = 1, min, max, hint,
}: { label: string; value: number | ''; onChange: (v: number) => void; unit?: string; step?: number; min?: number; max?: number; hint?: string }) {
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <div className="flex items-center rounded-2xl bg-surface-2 border border-line focus-within:border-accent">
        <input
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          className="w-full bg-transparent px-4 py-3 text-lg outline-none"
        />
        {unit && <span className="pr-4 text-muted">{unit}</span>}
      </div>
    </label>
  );
}

export function Segmented<T extends string | number>({
  label, hint, value, options, onChange, cols,
}: { label?: string; hint?: string; value: T; options: { value: T; label: string; sub?: string }[]; onChange: (v: T) => void; cols?: number }) {
  return (
    <div>
      {label && <Label hint={hint}>{label}</Label>}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols ?? options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            onClick={() => onChange(o.value)}
            className={cx(
              'rounded-2xl border px-2 py-3 text-sm font-medium transition active:scale-[0.97]',
              o.value === value ? 'bg-accent text-accent-ink border-accent' : 'bg-surface-2 border-line text-ink',
            )}
          >
            {o.label}
            {o.sub && <div className={cx('text-xs mt-0.5 font-normal', o.value === value ? 'text-accent-ink/70' : 'text-muted')}>{o.sub}</div>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Chips<T extends string>({
  label, hint, values, options, onChange,
}: { label?: string; hint?: string; values: T[]; options: { value: T; label: string }[]; onChange: (v: T[]) => void }) {
  return (
    <div>
      {label && <Label hint={hint}>{label}</Label>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = values.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onChange(on ? values.filter((v) => v !== o.value) : [...values, o.value])}
              className={cx('rounded-full border px-4 py-2 text-sm', on ? 'bg-accent text-accent-ink border-accent' : 'bg-surface-2 border-line')}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-surface-2 border border-line px-4 py-3 text-left">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
      <div className={cx('h-7 w-12 shrink-0 rounded-full p-1 transition', value ? 'bg-accent' : 'bg-line')}>
        <div className={cx('h-5 w-5 rounded-full bg-white transition', value && 'translate-x-5')} />
      </div>
    </button>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mt-6 mb-3 px-1">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{children}</h2>
      {right}
    </div>
  );
}

export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl bg-surface border-t border-line p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
        {title && <h3 className="text-xl font-bold mb-3">{title}</h3>}
        {children}
      </div>
    </div>
  );
}

export { cx };
