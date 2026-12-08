import { useState } from 'react';
import { api } from '../../services/api.js';
import { SCREENSHOT_TIMEFRAMES as TIMEFRAMES, SCREENSHOT_STAGES as STAGES } from '../../constants.js';

const MAX_FILE_BYTES = 8 * 1024 * 1024;

// Lets you attach multiple chart screenshots to one entry, each tagged with
// the timeframe it was taken on (e.g. 4H for HTF context, 1m for the entry
// trigger). Each file is uploaded to the backend immediately on selection —
// `value` holds the resulting { timeframe, url, caption } objects, which get
// saved as part of the entry payload when the whole form is submitted.
export default function ScreenshotUploader({ value, onChange }) {
  const [pendingTimeframe, setPendingTimeframe] = useState('1m');
  const [pendingStage, setPendingStage] = useState('Setup');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setError('Image is larger than 8MB.');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.append('screenshot', file);
      const { data } = await api.post('/uploads', body, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onChange([...value, { timeframe: pendingTimeframe, stage: pendingStage, url: data.url, caption: '' }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function updateCaption(index, caption) {
    onChange(value.map((s, i) => (i === index ? { ...s, caption } : s)));
  }

  function remove(index) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ maxWidth: 160 }}>
          <label htmlFor="screenshot-tf">Timeframe</label>
          <select id="screenshot-tf" value={pendingTimeframe} onChange={(e) => setPendingTimeframe(e.target.value)}>
            {TIMEFRAMES.map((tf) => <option key={tf}>{tf}</option>)}
          </select>
        </div>
        <div className="field" style={{ maxWidth: 160 }}>
          <label htmlFor="screenshot-stage">Moment</label>
          <select id="screenshot-stage" value={pendingStage} onChange={(e) => setPendingStage(e.target.value)}>
            {STAGES.map((st) => <option key={st}>{st}</option>)}
          </select>
        </div>
        <div className="field" style={{ flex: '1 1 220px' }}>
          <label htmlFor="screenshot-file">Add chart screenshot</label>
          <input id="screenshot-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} disabled={uploading} />
        </div>
      </div>

      {uploading && <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Uploading…</p>}
      {error && <p className="auth-error">{error}</p>}

      {value.length > 0 && (
        <div className="screenshot-grid">
          {value.map((s, i) => (
            <div className="screenshot-thumb" key={s.url + i}>
              <img src={s.url} alt={`${s.timeframe} chart screenshot`} />
              <div className="screenshot-thumb-meta">
                <span className="tag">{s.timeframe} · {s.stage || 'Setup'}</span>
                <button type="button" className="btn-ghost btn-danger" onClick={() => remove(i)}>Remove</button>
              </div>
              <input
                type="text"
                placeholder="Caption (optional)"
                value={s.caption}
                onChange={(e) => updateCaption(i, e.target.value)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
