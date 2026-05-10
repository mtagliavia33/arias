import Anthropic from '@anthropic-ai/sdk';
import { getDb } from '../db/schema';

const MODEL = 'claude-opus-4-7';
let _client: Anthropic | null = null;
function client() {
  if (_client) return _client;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not configured');
  _client = new Anthropic({ apiKey: key });
  return _client;
}

const OWNED_DOMAINS = new Set([
  'ariasagencies.com',
  'simon-arias.com',
  'simonarias.net',
  'ariasorganization.com',
  'linkedin.com',
  'x.com',
  'twitter.com',
]);

const KNOWN_NEGATIVE = new Set([
  'crediblelaw.com',
  'pissedconsumer.com',
  'fuzzypandaresearch.com',
  'viceroyresearch.org',
  'ailvictims.com',
  'transition-strategies.com',
  'capclaw.com',
]);

export async function classifyUrl(url: string): Promise<{ classification: string; sentiment: string; confidence: number; reason: string }> {
  const domain = new URL(url).hostname.replace(/^www\./, '');
  if (OWNED_DOMAINS.has(domain)) {
    return { classification: 'owned', sentiment: 'positive', confidence: 1, reason: 'owned domain allowlist' };
  }
  if (KNOWN_NEGATIVE.has(domain)) {
    return { classification: 'negative', sentiment: 'negative', confidence: 0.95, reason: 'known-negative domain' };
  }

  let pageText = '';
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 AriasReputationBot/1.0' } });
    const html = await r.text();
    pageText = html.replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .slice(0, 6000);
  } catch (e) {
    return { classification: 'unknown', sentiment: 'neutral', confidence: 0, reason: `fetch failed: ${(e as Error).message}` };
  }

  const resp = await client().messages.create({
    model: MODEL,
    max_tokens: 400,
    messages: [{
      role: 'user',
      content: `Classify this web page in the context of online reputation management for Simon Arias / Arias Agencies / Arias Organization.
URL: ${url}
Domain: ${domain}
Page text excerpt:
"""
${pageText}
"""

Respond ONLY with JSON in this exact shape:
{"classification": "owned|friendly|neutral|negative", "sentiment": "positive|neutral|negative", "confidence": 0.0-1.0, "reason": "one sentence"}

Definitions:
- owned: a property Simon controls.
- friendly: positive press, partner site, awards, podcast appearance, charity coverage.
- neutral: directory or descriptive listing, no clear sentiment.
- negative: lawsuits, complaints, exposés, harassment claims, plaintiff law firms targeting the brand, short-seller reports, anti-AIL advocacy.`
    }],
  });
  const text = resp.content.find(b => b.type === 'text');
  const raw = text && text.type === 'text' ? text.text : '{}';
  const m = raw.match(/\{[\s\S]*\}/);
  try {
    const parsed = JSON.parse(m ? m[0] : raw);
    return parsed;
  } catch {
    return { classification: 'unknown', sentiment: 'neutral', confidence: 0, reason: 'parse failed' };
  }
}

export async function classifyAndStore(url: string) {
  const result = await classifyUrl(url);
  const db = getDb();
  db.prepare(`
    UPDATE urls
       SET classification = ?, sentiment = ?, sentiment_confidence = ?, notes = COALESCE(notes, ?), reviewed_at = datetime('now')
     WHERE url = ?
  `).run(result.classification, result.sentiment, result.confidence, result.reason, url);
  return result;
}
