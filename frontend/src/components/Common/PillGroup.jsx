// Single-select "pill" control used throughout EntryForm (direction, outcome,
// judas swing Y/N, etc). Deliberately allows deselecting the active pill —
// mirrors the original prototype where a value can be left unset.
export default function PillGroup({ options, value, onChange, variant }) {
  return (
    <div className="pill-group">
      {options.map((opt) => {
        const selected = value === opt.value;
        const cls = ['pill', variant?.(opt.value), selected && 'selected'].filter(Boolean).join(' ');
        return (
          <div
            key={opt.value}
            className={cls}
            role="button"
            tabIndex={0}
            onClick={() => onChange(selected ? null : opt.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChange(selected ? null : opt.value);
              }
            }}
          >
            {opt.label}
          </div>
        );
      })}
    </div>
  );
}
