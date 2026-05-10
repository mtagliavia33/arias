import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Card, H1, H2, Pill } from '../components/ui';

export function Strategy() {
  const [data, setData] = useState<any | null>(null);
  useEffect(() => { api.strategy().then(setData); }, []);
  if (!data) return <div>Loading…</div>;

  return (
    <div>
      <H1>Strategy</H1>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <Card><div className="text-xs text-slate-400">Negatives on Page 1 (all keywords)</div><div className="text-3xl font-bold text-red-400">{data.summary.total_negatives_on_page1}</div></Card>
        <Card><div className="text-xs text-slate-400">Owned slots</div><div className="text-3xl font-bold text-emerald-400">{data.summary.owned_slots}</div></Card>
        <Card><div className="text-xs text-slate-400">Keywords tracked</div><div className="text-3xl font-bold">{data.summary.keywords_tracked}</div></Card>
      </div>
      <Card className="mb-4">
        <H2>Recommended actions</H2>
        <ol className="space-y-2">
          {data.recommendations.map((r: any, i: number) => (
            <li key={i} className="flex gap-3">
              <Pill kind={r.priority === 1 ? 'critical' : r.priority === 2 ? 'warn' : 'info'}>P{r.priority}</Pill>
              <div>
                <div className="font-medium">{r.title}</div>
                <div className="text-sm text-slate-400">{r.rationale}</div>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <H2>90-day playbook</H2>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-semibold mb-2">Days 1–30: Foundation</div>
            <ul className="list-disc list-inside text-slate-300 space-y-1">
              <li>Audit + tag every URL on page 1 across all keywords</li>
              <li>Stand up Crunchbase, Wikipedia draft (if notable), Forbes Council application</li>
              <li>Optimize all owned domains with Person/Organization schema</li>
              <li>Generate + publish 4 LinkedIn long-form articles</li>
              <li>Submit 2 wire-grade press releases (AccessNewswire / EIN Presswire)</li>
              <li>Claim Google Knowledge Panel for Simon</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Days 31–60: Volume</div>
            <ul className="list-disc list-inside text-slate-300 space-y-1">
              <li>2 LinkedIn articles + 1 press release per week</li>
              <li>Pitch 20 podcasts; book 3 guest appearances</li>
              <li>Pitch 10 industry journalists for positive stories</li>
              <li>Build out X, Instagram, YouTube channels with consistent posting</li>
              <li>Earn 5+ backlinks to owned domains from DA 50+ sites</li>
              <li>Add 10 friendly profiles (speaker bureaus, About.me, Muck Rack, etc.)</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Days 61–90: Suppress</div>
            <ul className="list-disc list-inside text-slate-300 space-y-1">
              <li>Review SERP movement weekly; adjust angles for stuck negatives</li>
              <li>Double-down on keyword variations where positives ranked</li>
              <li>Consider book authorship + Amazon author page</li>
              <li>Apply to Entrepreneur / Inc. / Forbes contributor programs</li>
              <li>Negotiate for content corrections/updates on negative pages where possible</li>
              <li>Lock in monthly ongoing cadence based on what worked</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
