import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, Pill, H1, TextInput, Select } from '../components/ui';

export function Work() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ title: '', description: '', kind: 'publish', priority: 2, target_url: '' });
  async function load() { setList(await api.work()); }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <H1>Work Orders</H1>
      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-2">
          <TextInput placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <Select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
            {['publish','edit-profile','submit-press-release','record-video','request-podcast','book-speaking','submit-directory','request-link'].map(k => <option key={k}>{k}</option>)}
          </Select>
          <TextInput placeholder="Target URL (optional)" value={form.target_url} onChange={e => setForm({ ...form, target_url: e.target.value })} />
          <TextInput type="number" placeholder="Priority (1-3)" value={form.priority} onChange={e => setForm({ ...form, priority: Number(e.target.value) })} />
          <TextInput className="col-span-2" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="mt-2"><Btn onClick={async () => { if (form.title) { await api.addWork(form); setForm({ ...form, title: '', description: '', target_url: '' }); await load(); } }}>Add work order</Btn></div>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400">
            <th className="pb-2">Title</th><th>Kind</th><th>P</th><th>Status</th><th></th>
          </tr></thead>
          <tbody>
            {list.map(w => (
              <tr key={w.id} className="border-t border-slate-800">
                <td className="py-2">
                  <div>{w.title}</div>
                  {w.description && <div className="text-xs text-slate-400">{w.description}</div>}
                  {w.target_url && <a href={w.target_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">{w.target_url}</a>}
                </td>
                <td>{w.kind}</td>
                <td>{w.priority}</td>
                <td><Pill kind={w.status === 'done' ? 'owned' : w.status === 'blocked' ? 'critical' : 'info'}>{w.status}</Pill></td>
                <td className="text-right whitespace-nowrap">
                  <Select defaultValue={w.status} onChange={async e => { await api.patchWork(w.id, { status: e.target.value }); await load(); }}>
                    {['open','in-progress','done','blocked'].map(s => <option key={s}>{s}</option>)}
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
