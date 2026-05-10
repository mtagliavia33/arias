import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, H1, TextInput, Select } from '../components/ui';

export function Assets() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', url: '', platform: 'owned-domain', kind: 'profile', authority_score: 0, notes: '' });
  async function load() { setList(await api.assets()); }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <H1>Asset Registry</H1>
      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-2">
          <TextInput placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <TextInput placeholder="URL" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} />
          <Select value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
            {['owned-domain','linkedin','x','medium','wordpress','crunchbase','youtube','podcast','press','directory','speaker-bureau','forbes-council','book'].map(p => <option key={p}>{p}</option>)}
          </Select>
          <Select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
            {['profile','publication','press-release','article','video','podcast-ep','directory-listing','book','speaker-bio'].map(p => <option key={p}>{p}</option>)}
          </Select>
          <TextInput type="number" placeholder="Authority score" value={form.authority_score} onChange={e => setForm({ ...form, authority_score: Number(e.target.value) })} />
          <TextInput placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
        <div className="mt-2"><Btn onClick={async () => { if (form.name && form.url) { await api.addAsset(form); setForm({ ...form, name: '', url: '', notes: '' }); await load(); } }}>Add asset</Btn></div>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400">
            <th className="pb-2">Name</th><th>Platform</th><th>Kind</th><th>DA</th><th>Status</th><th></th>
          </tr></thead>
          <tbody>
            {list.map(a => (
              <tr key={a.id} className="border-t border-slate-800">
                <td className="py-2"><a href={a.url} target="_blank" rel="noreferrer" className="hover:underline">{a.name}</a><div className="text-xs text-slate-500">{a.url}</div></td>
                <td>{a.platform}</td>
                <td>{a.kind}</td>
                <td>{a.authority_score ?? '—'}</td>
                <td>{a.status}</td>
                <td className="text-right"><Btn variant="danger" onClick={async () => { await api.removeAsset(a.id); await load(); }}>Delete</Btn></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
