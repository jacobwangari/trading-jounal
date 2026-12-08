// A single on/off pill for a boolean (e.g. "EIA report day").
export default function ToggleChip({ label, value, onChange }) {
  return (
    <div
      className={`pill${value ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={!!value}
      onClick={() => onChange(!value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(!value); }
      }}
    >
      {label}
    </div>
  );
}
