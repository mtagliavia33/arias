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

const SUBJECT = `Simon Arias is the founder and State General Agent of the Arias Organization (formerly Arias Agencies),
the largest distribution center for Globe Life's American Income Life division. Founded in 2008 in Pittsburgh, PA,
the Arias Organization has grown to 13+ offices across 8 states. Simon became the youngest State General Agent in
American Income Life history at age 24. He is also a speaker, entrepreneur, and host of the GRINDcast podcast on
leadership, entrepreneurship, and mindset. He co-founded community-impact initiatives Steel City Impact (Pittsburgh)
and Inspiring Minds (Youngstown), supporting at-risk youth.`;

const CONTENT_PROMPTS: Record<string, (input: ContentInput) => string> = {
  article: (i) => `Write a 700-900 word original, SEO-optimized article in a confident, professional but human tone.
Subject background: ${SUBJECT}
Title/angle the article around: "${i.angle}"
Target keyword to weave in naturally (don't keyword-stuff): "${i.keyword || ''}"
Audience: ${i.audience || 'business readers and aspiring insurance professionals'}.
Include a strong opening hook, 3-4 H2 subheads, concrete examples, and a closing call to follow Simon's work.
Output Markdown only, starting with the H1 title.`,

  'press-release': (i) => `Write a wire-service-grade press release in standard AP format about: "${i.angle}"
Subject background: ${SUBJECT}
Include dateline (PITTSBURGH, PA), strong lede with the news hook, a quote from Simon Arias, supporting quote from
a stakeholder, boilerplate paragraph about the Arias Organization, and contact line at bottom (use placeholder
press@ariasorganization.com). 400-550 words. Output plain text in standard release format.`,

  'profile-bio': (i) => `Write a polished third-person bio for Simon Arias for the platform: ${i.target_platform}.
Subject background: ${SUBJECT}
Length: ${i.length || '120-180 words'}.
Tone: ${i.tone || 'professional, accomplished, approachable'}.
Include: title, organization, key achievements (youngest SGA at 24, 16+ years building org, 13 offices/8 states),
podcast (GRINDcast), community work (Steel City Impact, Inspiring Minds). End with a verb-first call to connect.
Output plain text only.`,

  'social-post': (i) => `Write 3 distinct social post variants for ${i.target_platform || 'LinkedIn'} about: "${i.angle}"
Subject background: ${SUBJECT}
Each variant: 100-220 words for LinkedIn (or platform-appropriate length), strong hook in first line, line breaks
for readability, no hashtag spam (max 3 relevant hashtags), and a question at the end to drive comments.
Output as JSON: { "variants": [{ "post": "..." }, ...] }`,

  'outreach-email': (i) => `Write a short, personalized outreach email to a ${i.target_kind || 'journalist'} at ${i.outlet || 'a relevant outlet'}
about Simon Arias. Goal: ${i.goal || 'pitch a story angle that would result in positive coverage with a backlink'}.
Angle: "${i.angle}"
Subject background: ${SUBJECT}
Constraints: 120 words max, conversational tone, lead with what's in it for them (story value, audience fit),
specific compliment showing you know their work, clear single ask, easy out. No "I hope this finds you well."
Output as JSON: { "subject": "...", "body": "..." }`,

  'podcast-pitch': (i) => `Write a podcast guest pitch email for Simon Arias to appear on "${i.outlet}".
Goal: ${i.goal || 'book Simon as a guest to drive a high-authority episode page that will rank in branded SERPs'}
Angle / proposed topic: "${i.angle}"
Subject background: ${SUBJECT}
Constraints: 130 words max, lead with why their audience cares, 3 bullet topic ideas, 2 sentence credibility blurb,
clear scheduling CTA. Output JSON: { "subject": "...", "body": "..." }`,

  'speaker-bio': (i) => `Write a speaker bio for Simon Arias for a ${i.outlet || 'business conference'} on ${i.angle || 'leadership and entrepreneurship'}.
Subject background: ${SUBJECT}
Length: 150-220 words, third person, confident, suited for the back of a conference program.
Output plain text.`,
};

export type ContentInput = {
  kind: keyof typeof CONTENT_PROMPTS;
  angle: string;
  keyword?: string;
  target_platform?: string;
  target_asset_id?: number;
  outlet?: string;
  target_kind?: string;
  goal?: string;
  audience?: string;
  length?: string;
  tone?: string;
};

export async function generateContent(input: ContentInput): Promise<{ id: number; title: string; body: string; meta: any }> {
  const promptFn = CONTENT_PROMPTS[input.kind];
  if (!promptFn) throw new Error(`Unknown content kind: ${input.kind}`);
  const prompt = promptFn(input);

  const resp = await client().messages.create({
    model: MODEL,
    max_tokens: 2400,
    messages: [{ role: 'user', content: prompt }],
  });

  const textBlock = resp.content.find((b) => b.type === 'text');
  const raw = textBlock && textBlock.type === 'text' ? textBlock.text : '';

  let body = raw;
  let meta: any = {};
  if (input.kind === 'social-post' || input.kind === 'outreach-email' || input.kind === 'podcast-pitch') {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) {
      try { meta = JSON.parse(m[0]); body = raw; } catch { /* fall through */ }
    }
  }

  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : (meta?.subject || `${input.kind}: ${input.angle.slice(0, 60)}`);

  const db = getDb();
  const info = db.prepare(`
    INSERT INTO content_pieces (title, kind, target_keyword, target_platform, target_asset_id, angle, body, meta_json, status, generated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
  `).run(
    title,
    input.kind,
    input.keyword ?? null,
    input.target_platform ?? null,
    input.target_asset_id ?? null,
    input.angle,
    body,
    Object.keys(meta).length ? JSON.stringify(meta) : null,
    MODEL,
  );

  return { id: Number(info.lastInsertRowid), title, body, meta };
}
