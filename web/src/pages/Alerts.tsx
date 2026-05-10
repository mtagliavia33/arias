import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, Btn, Pill, H1 } from '../components/ui';

export function Alerts() {
  const [list, setList] = useState<any[]>([]);
  const [unack, setUnack] = useState(true);
  async function load() { setList(await api.alerts(unack)); }
  useEffect(() => { load(); }, [unack]);

  return (
    <div>
      <H1>Alerts</H1>
      <Card className="mb-4 flex gap-2 items-center">
        <Btn variant={unack ? 'primary' : 'ghost'} onClick={() => setUnack(true)}>Unacknowledged</Btn>
        <Btn variant={unack ? 'ghost' : 'primary'} onClick={() => setUnack(false)}>All</Btn>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-400"><th className="pb-2">When</th><th>Severity</th><th>Title</th><th>Detail</th><th></th></tr></thead>
          <tbody>
            {list.map(a => (
              <tr key={a.id} className="border-t border-slate-800 align-top">
                <td className="py-2 text-slate-400">{a.created_at?.slice(0, 16)}</td>
                <td><Pill kind={a.severity}>{a.severity}</Pill></td>
                <td>{a.title}{a.url && <div className="text-xs"><a href={a.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">{a.url}</a></div>}</td>
                <td className="text-slate-400">{a.detail}</td>
                <td className="text-right">{!a.acknowledged && <Btn variant="ghost" onClick={async () => { await api.ackAlert(a.id); await load(); }}>Ack</Btn>}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={5} className="text-center py-4 text-slate-500">No alerts</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
