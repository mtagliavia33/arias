import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, Pill, H1, Select } from '../components/ui';

export function Urls() {
  const [list, setList] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  async function load() { setList(await api.urls(filter || undefined)); }
  useEffect(() => { load(); }, [filter]);

  async function setClass(id: number, classification: string) {
    await api.patchUrl(id, { classification });
    await load();
  }

  return (
    <div>
      <H1>URLs</H1>
      <Card className="mb-4 flex gap-3 items-center">
        <span className="text-sm text-slate-400">Filter:</span>
        <Select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="owned">Owned</option>
          <option value="friendly">Friendly</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
          <option value="unknown">Unknown</option>
        </Select>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400">
            <th className="pb-2">URL</th><th>Class</th><th>Sentiment</th><th>DA</th><th></th>
          </tr></thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} className="border-t border-slate-800 align-top">
                <td className="py-2 max-w-md">
                  <a href={u.url} className="hover:underline" target="_blank" rel="noreferrer">{u.title || u.url}</a>
                  <div className="text-xs text-slate-500">{u.domain}</div>
                  {u.notes && <div className="text-xs text-slate-400 mt-1">{u.notes}</div>}
                </td>
                <td><Pill kind={u.classification} /></td>
                <td className="text-slate-300">{u.sentiment || '—'}</td>
                <td className="text-slate-300">{u.authority_score ?? '—'}</td>
                <td className="text-right whitespace-nowrap">
                  <Select defaultValue={u.classification} onChange={e => setClass(u.id, e.target.value)}>
                    <option value="owned">owned</option>
                    <option value="friendly">friendly</option>
                    <option value="neutral">neutral</option>
                    <option value="negative">negative</option>
                    <option value="unknown">unknown</option>
                  </Select>
                  <span className="ml-2"><Btn variant="ghost" onClick={async () => { await api.classifyUrl(u.id); await load(); }}>AI classify</Btn></span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
