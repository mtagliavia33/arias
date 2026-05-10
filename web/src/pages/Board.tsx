import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, Pill, H1, H2 } from '../components/ui';

export function Board() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [capturing, setCapturing] = useState(false);

  async function load() {
    setLoading(true);
    setData(await api.board());
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function recapture() {
    setCapturing(true);
    try { await api.captureAll(); await load(); } finally { setCapturing(false); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <H1>Page-1 Board</H1>
        <Btn onClick={recapture} disabled={capturing}>{capturing ? 'Capturing…' : 'Recapture all SERPs'}</Btn>
      </div>
      {loading && <div>Loading…</div>}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {data.map(b => (
          <Card key={b.keyword.id}>
            <div className="flex items-center justify-between mb-3">
              <H2>{b.keyword.term}</H2>
              <div className="text-2xl font-bold" style={{ color: b.score >= 70 ? '#34d399' : b.score >= 40 ? '#fbbf24' : '#f87171' }}>
                {b.score}
              </div>
            </div>
            <div className="text-xs text-slate-400 mb-2 flex gap-2">
              <Pill kind="owned">{b.counts.owned} owned</Pill>
              <Pill kind="friendly">{b.counts.friendly} friendly</Pill>
              <Pill kind="negative">{b.counts.negative} neg</Pill>
              <Pill kind="unknown">{b.counts.unknown} unk</Pill>
            </div>
            <ol className="space-y-1.5">
              {b.slots.map((s: any) => (
                <li key={s.position} className="flex items-start gap-2 text-sm">
                  <span className="w-6 text-right text-slate-500">{s.position}.</span>
                  <span className="w-24 shrink-0"><Pill kind={s.classification} /></span>
                  <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline text-slate-200 truncate flex-1" title={s.url}>
                    <span className="text-slate-400">{s.domain}</span> — {s.title}
                  </a>
                </li>
              ))}
              {b.slots.length === 0 && <li className="text-sm text-slate-500">No snapshot yet — click Recapture.</li>}
            </ol>
          </Card>
        ))}
      </div>
    </div>
  );
}
