export default function LoadingSpinner({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-faint)', padding: '40px 0', justifyContent: 'center' }}>
      <div className="spinner" role="status" aria-label="Loading" />
      {label && <span>{label}</span>}
    </div>
  );
}
