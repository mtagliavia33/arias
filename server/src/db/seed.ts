import { getDb } from './schema';

type SeedURL = {
  url: string;
  domain: string;
  title: string;
  classification: 'owned' | 'friendly' | 'neutral' | 'negative';
  sentiment?: 'positive' | 'neutral' | 'negative';
  authority_score?: number;
  notes?: string;
};

type SeedAsset = {
  name: string;
  url: string;
  platform: string;
  kind: string;
  authority_score?: number;
  notes?: string;
};

const KEYWORDS = [
  { term: 'simon arias', priority: 1 },
  { term: 'arias agencies', priority: 1 },
  { term: 'arias organization', priority: 1 },
  { term: 'simon arias lawsuit', priority: 2 },
  { term: 'arias agencies reviews', priority: 2 },
  { term: 'simon arias pittsburgh', priority: 3 },
];

const SEED_URLS: SeedURL[] = [
  // Owned
  { url: 'https://ariasagencies.com/', domain: 'ariasagencies.com', title: 'Arias | Independent Agent for AIL', classification: 'owned', sentiment: 'positive', authority_score: 35 },
  { url: 'https://simon-arias.com/', domain: 'simon-arias.com', title: 'Simon Arias | President/State Director', classification: 'owned', sentiment: 'positive', authority_score: 25 },
  { url: 'https://simonarias.net/', domain: 'simonarias.net', title: 'Home - Simon Arias', classification: 'owned', sentiment: 'positive', authority_score: 20 },
  { url: 'https://ariasorganization.com/', domain: 'ariasorganization.com', title: 'Home - Arias Organization', classification: 'owned', sentiment: 'positive', authority_score: 25 },
  { url: 'https://www.linkedin.com/in/simonarias', domain: 'linkedin.com', title: 'Simon Arias - American Income Life | LinkedIn', classification: 'owned', sentiment: 'positive', authority_score: 98 },
  { url: 'https://x.com/simonaarias', domain: 'x.com', title: 'Simon Arias (@simonAarias)', classification: 'owned', sentiment: 'positive', authority_score: 95 },

  // Friendly press / directories
  { url: 'https://finance.yahoo.com/news/state-director-arias-agencies-simon-220500646.html', domain: 'finance.yahoo.com', title: 'State Director of Arias Agencies Celebrates 16 Years', classification: 'friendly', sentiment: 'positive', authority_score: 100 },
  { url: 'https://www.accessnewswire.com/newsroom/en/computers-technology-and-internet/state-director-of-arias-agencies-simon-arias-celebrates-16-years-o-827955', domain: 'accessnewswire.com', title: 'Arias Agencies Celebrates 16 Years', classification: 'friendly', sentiment: 'positive', authority_score: 70 },
  { url: 'https://www.accessnewswire.com/newsroom/en/business-and-professional-services/simon-arias-on-the-power-of-internal-growth-for-external-success-890269', domain: 'accessnewswire.com', title: 'Simon Arias on the Power of Internal Growth', classification: 'friendly', sentiment: 'positive', authority_score: 70 },
  { url: 'https://cloutrep.com/profile/simon-arias/', domain: 'cloutrep.com', title: 'Simon Arias – Cloutrep', classification: 'friendly', sentiment: 'positive', authority_score: 30 },
  { url: 'https://agency.nilife.com/united-states/new-york/white-plains/simon-arias', domain: 'nilife.com', title: 'Simon Arias Life Insurance Agent | Globe Life', classification: 'friendly', sentiment: 'positive', authority_score: 40 },
  { url: 'https://www.issuewire.com/what-does-the-future-hold-for-simon-arias-and-the-arias-organization-formerly-arias-agencies-1805392806420092', domain: 'issuewire.com', title: 'Future of Simon Arias and the Arias Organization', classification: 'friendly', sentiment: 'positive', authority_score: 50 },
  { url: 'https://www.slideshare.net/slideshow/simon-arias-entrepreneur-motivational-leader-founder-of-arias-agencies/281431504', domain: 'slideshare.net', title: 'Simon Arias Entrepreneur, Motivational Leader & Founder', classification: 'friendly', sentiment: 'positive', authority_score: 90 },

  // Neutral
  { url: 'https://www.bbb.org/us/fl/tampa/profile/insurance-companies/american-income-life-insurance-company-arias-organization-0653-90279697', domain: 'bbb.org', title: 'BBB Business Profile - Arias Organization', classification: 'neutral', sentiment: 'neutral', authority_score: 90 },

  // Negative
  { url: 'https://insurancenewsnet.com/innarticle/eeoc-takes-on-sexual-harassment-cases-against-pittsburgh-based-agency', domain: 'insurancenewsnet.com', title: 'EEOC takes on sexual harassment cases against Pittsburgh-based agency', classification: 'negative', sentiment: 'negative', authority_score: 75, notes: 'EEOC harassment coverage' },
  { url: 'https://insurancenewsnet.com/innarticle/amid-swirl-of-allegations-stock-drop-globe-life-execs-say-allegations-unfounded', domain: 'insurancenewsnet.com', title: 'Amid swirl of lawsuits, stock drop, Globe Life execs respond', classification: 'negative', sentiment: 'negative', authority_score: 75, notes: 'Globe Life lawsuit allegations' },
  { url: 'https://crediblelaw.com/arias-agencies-lawsuit/', domain: 'crediblelaw.com', title: 'Arias Agencies Lawsuit: What Victims and Insurance Professionals Need to Know', classification: 'negative', sentiment: 'negative', authority_score: 30, notes: 'Plaintiff law firm targeting brand' },
  { url: 'https://www.glassdoor.com/Reviews/Simon-Arias-Agency-Reviews-E252245.htm', domain: 'glassdoor.com', title: 'Simon Arias Agency Reviews (150)', classification: 'negative', sentiment: 'negative', authority_score: 91, notes: 'Mixed employee reviews; significant negative sentiment' },
  { url: 'https://fuzzypandaresearch.com/globe-life-american-income-life-david-zophin-steve-greer/', domain: 'fuzzypandaresearch.com', title: 'Globe Life - Insurance Fraud (Fuzzy Panda short report)', classification: 'negative', sentiment: 'negative', authority_score: 45, notes: 'Short-seller research' },
  { url: 'https://www.transition-strategies.com/news/2023/4/11/the-worst-sexual-harassment-case-ever', domain: 'transition-strategies.com', title: 'The Worst Sexual Harassment Case Ever?', classification: 'negative', sentiment: 'negative', authority_score: 25 },
  { url: 'https://ailvictims.com/news/', domain: 'ailvictims.com', title: 'AIL Victims - News', classification: 'negative', sentiment: 'negative', authority_score: 20, notes: 'Anti-AIL/Globe Life advocacy site' },
  { url: 'https://arias-agencies.pissedconsumer.com/review.html', domain: 'pissedconsumer.com', title: 'Arias Agencies Reviews | PissedConsumer', classification: 'negative', sentiment: 'negative', authority_score: 65 },
  { url: 'https://viceroyresearch.org/wp-content/uploads/2024/12/Globe-Life-Legal-Hold-Notice.pdf', domain: 'viceroyresearch.org', title: 'Viceroy Research - Globe Life Legal Hold Notice', classification: 'negative', sentiment: 'negative', authority_score: 45 },
  { url: 'https://www.courtlistener.com/docket/63229942/zinsky-v-russin/', domain: 'courtlistener.com', title: 'ZINSKY v. RUSSIN, 2:22-cv-00547', classification: 'negative', sentiment: 'negative', authority_score: 85, notes: 'Federal court docket' },
  { url: 'https://capclaw.com/wp-content/uploads/2023/03/Zinsky-Amended-Complaint.pdf', domain: 'capclaw.com', title: 'Zinsky Amended Complaint', classification: 'negative', sentiment: 'negative', authority_score: 35 },
];

const SEED_ASSETS: SeedAsset[] = [
  { name: 'Arias Agencies (corporate site)', url: 'https://ariasagencies.com/', platform: 'owned-domain', kind: 'publication', authority_score: 35 },
  { name: 'simon-arias.com (personal site)', url: 'https://simon-arias.com/', platform: 'owned-domain', kind: 'publication', authority_score: 25 },
  { name: 'simonarias.net', url: 'https://simonarias.net/', platform: 'owned-domain', kind: 'publication', authority_score: 20 },
  { name: 'ariasorganization.com', url: 'https://ariasorganization.com/', platform: 'owned-domain', kind: 'publication', authority_score: 25 },
  { name: 'LinkedIn Profile', url: 'https://www.linkedin.com/in/simonarias', platform: 'linkedin', kind: 'profile', authority_score: 98 },
  { name: 'X / Twitter (@simonAarias)', url: 'https://x.com/simonaarias', platform: 'x', kind: 'profile', authority_score: 95 },
  { name: 'Globe Life agent page', url: 'https://agency.nilife.com/united-states/new-york/white-plains/simon-arias', platform: 'directory', kind: 'directory-listing', authority_score: 40 },
  { name: 'Cloutrep profile', url: 'https://cloutrep.com/profile/simon-arias/', platform: 'directory', kind: 'profile', authority_score: 30 },
  { name: 'GRINDcast (podcast)', url: 'https://grindcast.com', platform: 'podcast', kind: 'podcast-ep', authority_score: 30, notes: 'Verify URL — Simon hosts' },
];

export function seedIfEmpty() {
  const db = getDb();
  const kwCount = db.prepare('SELECT COUNT(*) as c FROM keywords').get() as { c: number };
  if (kwCount.c === 0) {
    const ins = db.prepare('INSERT INTO keywords (term, priority) VALUES (?, ?)');
    for (const k of KEYWORDS) ins.run(k.term, k.priority);
  }

  const urlCount = db.prepare('SELECT COUNT(*) as c FROM urls').get() as { c: number };
  if (urlCount.c === 0) {
    const ins = db.prepare(`
      INSERT INTO urls (url, domain, title, classification, sentiment, authority_score, notes, last_seen, reviewed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `);
    for (const u of SEED_URLS) {
      ins.run(u.url, u.domain, u.title, u.classification, u.sentiment ?? null, u.authority_score ?? null, u.notes ?? null);
    }
  }

  const assetCount = db.prepare('SELECT COUNT(*) as c FROM assets').get() as { c: number };
  if (assetCount.c === 0) {
    const ins = db.prepare(`
      INSERT INTO assets (name, url, platform, kind, authority_score, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const a of SEED_ASSETS) {
      ins.run(a.name, a.url, a.platform, a.kind, a.authority_score ?? null, a.notes ?? null);
    }
  }
}
