const TABS = [
  { id: 'entry', label: 'New Entry' },
  { id: 'log', label: 'Log' },
  { id: 'stats', label: 'Stats' }
];

// Named Sidebar per the project structure, but rendered as a horizontal
// tab bar to match the single-page layout — swap the className/markup here
// if you want an actual left-hand sidebar instead.
export default function Sidebar({ active, onChange }) {
  return (
    <nav className="tabs">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={active === tab.id ? 'active' : ''}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
