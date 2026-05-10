import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, H1, TextInput } from '../components/ui';

export function Keywords() {
  const [list, setList] = useState<any[]>([]);
  const [term, setTerm] = useState('');
  const [priority, setPriority] = useState(1);
  async function load() { setList(await api.keywords()); }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <H1>Keywords</H1>
      <Card className="mb-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <div className="text-xs text-slate-400 mb-1">Term</div>
            <TextInput value={term} onChange={e => setTerm(e.target.value)} placeholder='e.g. "simon arias podcast"' />
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Priority</div>
            <TextInput type="number" value={priority} onChange={e => setPriority(Number(e.target.value))} className="w-24" />
          </div>
          <Btn onClick={async () => { if (term) { await api.addKeyword(term, priority); setTerm(''); await load(); } }}>Add</Btn>
        </div>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400">
            <th className="pb-2">Term</th><th>Priority</th><th>Active</th><th></th>
          </tr></thead>
          <tbody>
            {list.map(k => (
              <tr key={k.id} className="border-t border-slate-800">
                <td className="py-2">{k.term}</td>
                <td>{k.priority}</td>
                <td>{k.active ? 'yes' : 'no'}</td>
                <td className="text-right">
                  <Btn variant="ghost" onClick={async () => { await api.captureOne(k.id); }}>Capture</Btn>
                  <span className="ml-2"><Btn variant="danger" onClick={async () => { await api.removeKeyword(k.id); await load(); }}>Disable</Btn></span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
