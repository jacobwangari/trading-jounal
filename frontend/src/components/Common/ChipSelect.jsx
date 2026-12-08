// Multi-select pills (e.g. which levels were swept, which rules were broken).
export default function ChipSelect({ options, value, onChange }) {
  const toggle = (opt) => onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  return (
    <div className="pill-group">
      {options.map((opt) => {
        const on = value.includes(opt);
        return (
          <div
            key={opt}
            className={`pill${on ? ' selected' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            onClick={() => toggle(opt)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(opt); }
            }}
          >
            {opt}
          </div>
        );
      })}
    </div>
  );
}
