import { useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, H1, H2, TextInput, TextArea, Select } from '../components/ui';

const KINDS = [
  { v: 'article', label: 'Article (700-900 words, SEO)' },
  { v: 'press-release', label: 'Press release (wire-grade)' },
  { v: 'profile-bio', label: 'Profile bio (LinkedIn/Crunchbase/etc)' },
  { v: 'social-post', label: 'Social post (3 variants)' },
  { v: 'outreach-email', label: 'Outreach email (journalist/podcaster)' },
  { v: 'podcast-pitch', label: 'Podcast guest pitch' },
  { v: 'speaker-bio', label: 'Speaker bio' },
];

export function Generate() {
  const [kind, setKind] = useState('article');
  const [angle, setAngle] = useState('How Simon Arias built one of the largest AIL distribution centers in the country');
  const [keyword, setKeyword] = useState('simon arias');
  const [target_platform, setPlatform] = useState('LinkedIn');
  const [outlet, setOutlet] = useState('');
  const [target_kind, setTargetKind] = useState('journalist');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  async function run() {
    setBusy(true);
    setResult(null);
    try {
      const r = await api.generate({ kind, angle, keyword, target_platform, outlet, target_kind });
      setResult(r);
    } catch (e: any) {
      setResult({ error: e.message });
    } finally { setBusy(false); }
  }

  return (
    <div>
      <H1>Generate Content</H1>
      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">Kind</div>
            <Select value={kind} onChange={e => setKind(e.target.value)} className="w-full">
              {KINDS.map(k => <option key={k.v} value={k.v}>{k.label}</option>)}
            </Select>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Target keyword (for SEO)</div>
            <TextInput value={keyword} onChange={e => setKeyword(e.target.value)} />
          </div>
          <div className="col-span-2">
            <div className="text-xs text-slate-400 mb-1">Angle / topic</div>
            <TextInput value={angle} onChange={e => setAngle(e.target.value)} />
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Target platform / outlet</div>
            <TextInput value={target_platform} onChange={e => setPlatform(e.target.value)} placeholder="LinkedIn / Crunchbase / Forbes Council" />
          </div>
          {(kind === 'outreach-email' || kind === 'podcast-pitch' || kind === 'speaker-bio') && (
            <>
              <div>
                <div className="text-xs text-slate-400 mb-1">Outlet / show</div>
                <TextInput value={outlet} onChange={e => setOutlet(e.target.value)} />
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">Target kind</div>
                <Select value={target_kind} onChange={e => setTargetKind(e.target.value)}>
                  {['journalist','podcaster','blogger','partner','speaker-bureau','conference','influencer'].map(k => <option key={k}>{k}</option>)}
                </Select>
              </div>
            </>
          )}
        </div>
        <div className="mt-3"><Btn onClick={run} disabled={busy}>{busy ? 'Generating…' : 'Generate with Claude'}</Btn></div>
      </Card>

      {result && (
        <Card>
          {result.error ? <div className="text-red-400">{result.error}</div> : (
            <>
              <H2>{result.title}</H2>
              <div className="text-xs text-slate-400 mb-2">Saved as draft #{result.id}</div>
              <TextArea rows={20} defaultValue={result.body} />
              {result.meta && Object.keys(result.meta).length > 0 && (
                <pre className="text-xs text-slate-400 mt-3 bg-slate-950 p-3 rounded overflow-auto">{JSON.stringify(result.meta, null, 2)}</pre>
              )}
            </>
          )}
        </Card>
      )}
    </div>
  );
}
