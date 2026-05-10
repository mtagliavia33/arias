import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, Pill, H1, Select, TextInput, TextArea } from '../components/ui';

export function Content() {
  const [list, setList] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState<any | null>(null);
  async function load() { setList(await api.content(filter || undefined)); }
  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <H1>Content Pipeline</H1>
      <Card className="mb-4 flex gap-3 items-center">
        <span className="text-sm text-slate-400">Status:</span>
        <Select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="draft">Draft</option>
          <option value="review">Review</option>
          <option value="approved">Approved</option>
          <option value="scheduled">Scheduled</option>
          <option value="published">Published</option>
        </Select>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400">
            <th className="pb-2">Title</th><th>Kind</th><th>Status</th><th>Platform</th><th>Updated</th><th></th>
          </tr></thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id} className="border-t border-slate-800">
                <td className="py-2 max-w-md truncate">{c.title}</td>
                <td>{c.kind}</td>
                <td><Pill kind={c.status === 'published' ? 'owned' : c.status === 'draft' ? 'unknown' : 'info'}>{c.status}</Pill></td>
                <td>{c.target_platform || '—'}</td>
                <td className="text-slate-400">{c.updated_at?.slice(0, 16)}</td>
                <td className="text-right">
                  <Btn variant="ghost" onClick={async () => setOpen(await api.contentOne(c.id))}>Open</Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {open && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-10" onClick={() => setOpen(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-lg max-w-3xl w-full max-h-[85vh] overflow-auto p-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <input className="bg-transparent text-xl font-semibold flex-1 outline-none" defaultValue={open.title}
                     onBlur={async e => { await api.patchContent(open.id, { title: e.target.value }); await load(); }} />
              <Btn variant="ghost" onClick={() => setOpen(null)}>Close</Btn>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
              <div><span className="text-slate-400">Kind:</span> {open.kind}</div>
              <div><span className="text-slate-400">Status:</span>
                <Select className="ml-1" defaultValue={open.status} onChange={async e => { await api.patchContent(open.id, { status: e.target.value }); await load(); }}>
                  {['draft','review','approved','scheduled','published','rejected'].map(s => <option key={s}>{s}</option>)}
                </Select>
              </div>
              <div><span className="text-slate-400">Platform:</span> <TextInput className="inline-block w-40 ml-1" defaultValue={open.target_platform || ''}
                onBlur={async e => { await api.patchContent(open.id, { target_platform: e.target.value }); }} /></div>
            </div>
            <TextArea rows={22} defaultValue={open.body} onBlur={async e => { await api.patchContent(open.id, { body: e.target.value }); }} />
            <div className="mt-3 flex gap-2 items-center">
              <span className="text-xs text-slate-400">Published URL:</span>
              <TextInput className="flex-1" placeholder="https://..." defaultValue={open.published_url || ''} onBlur={async e => { await api.patchContent(open.id, { published_url: e.target.value }); }} />
              <Btn variant="danger" onClick={async () => { await api.deleteContent(open.id); setOpen(null); await load(); }}>Delete</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
