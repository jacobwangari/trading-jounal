import { useAuth } from '../../hooks/useAuth.js';

export default function Navbar({ stats }) {
  const { user, logout } = useAuth();

  const winRate = stats?.winRate == null ? '—' : Math.round(stats.winRate * 100) + '%';

  return (
    <header className="top">
      <div className="brand">
        <svg width="46" height="30" viewBox="0 0 46 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="20" x2="46" y2="20" stroke="#2B2F38" strokeWidth="1" strokeDasharray="2 3" />
          <path d="M0 14 L14 14 L20 26 L28 4 L46 4" stroke="#C9A24B" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <div className="eyebrow">Sweep · Reverse · Journal</div>
          <h1>Liquidity Log</h1>
        </div>
      </div>
      <div className="top-stats">
        <div className="top-stat">
          <div className="n">{stats?.totalEntries ?? 0}</div>
          <div className="l">Entries</div>
        </div>
        <div className="top-stat">
          <div className="n">{winRate}</div>
          <div className="l">Win rate</div>
        </div>
        {user && (
          <div className="top-stat">
            <button className="btn-ghost" style={{ fontSize: 12 }} onClick={logout}>Sign out</button>
            <div className="l">{user.name}</div>
          </div>
        )}
      </div>
    </header>
  );
}
