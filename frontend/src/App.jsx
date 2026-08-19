import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Layout/Navbar.jsx';
import Sidebar from './components/Layout/Sidebar.jsx';
import AuthScreen from './components/Layout/AuthScreen.jsx';
import EntryForm from './components/EntryForm/EntryForm.jsx';
import LogView from './components/Log/LogView.jsx';
import StatsDashboard from './components/Stats/StatsDashboard.jsx';
import EntryDetail from './pages/EntryDetail.jsx';
import LoadingSpinner from './components/Common/LoadingSpinner.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useEntries } from './hooks/useEntries.js';

function JournalHome() {
  const [tab, setTab] = useState('entry');
  const { entries, stats, loading, fetchEntries, fetchStats, createEntry, deleteEntry } = useEntries();

  async function handleSaved(payload) {
    await createEntry(payload);
    await fetchStats();
    setTab('log');
  }

  return (
    <div className="shell">
      <Navbar stats={stats} />
      <Sidebar active={tab} onChange={setTab} />

      {tab === 'entry' && <EntryForm onSaved={handleSaved} />}
      {tab === 'log' && (
        <LogView entries={entries} loading={loading} fetchEntries={fetchEntries} deleteEntry={deleteEntry} />
      )}
      {tab === 'stats' && <StatsDashboard stats={stats} fetchStats={fetchStats} />}
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner label="Loading…" />;
  if (!user) return <AuthScreen />;

  return (
    <Routes>
      <Route path="/" element={<JournalHome />} />
      <Route path="/entries/:id" element={<EntryDetail />} />
    </Routes>
  );
}
