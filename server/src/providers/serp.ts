export type SerpResult = {
  position: number;
  url: string;
  title: string;
  snippet?: string;
  domain: string;
};

export interface SerpProvider {
  name: string;
  search(keyword: string, opts?: { num?: number; gl?: string; hl?: string }): Promise<SerpResult[]>;
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

class SerpApiProvider implements SerpProvider {
  name = 'serpapi';
  constructor(private apiKey: string) {}
  async search(keyword: string, opts?: { num?: number; gl?: string; hl?: string }): Promise<SerpResult[]> {
    const params = new URLSearchParams({
      engine: 'google',
      q: keyword,
      api_key: this.apiKey,
      num: String(opts?.num ?? 10),
      gl: opts?.gl ?? 'us',
      hl: opts?.hl ?? 'en',
    });
    const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
    if (!res.ok) throw new Error(`SerpAPI ${res.status}`);
    const data: any = await res.json();
    const organic = data.organic_results || [];
    return organic.slice(0, opts?.num ?? 10).map((r: any, i: number) => ({
      position: r.position ?? i + 1,
      url: r.link,
      title: r.title,
      snippet: r.snippet,
      domain: domainOf(r.link),
    }));
  }
}

class StubSerpProvider implements SerpProvider {
  name = 'stub';
  // Snapshots seeded from real recon performed during scaffolding.
  // Used until SERPAPI_KEY is configured.
  private fixtures: Record<string, SerpResult[]> = {
    'simon arias': [
      { position: 1, url: 'https://simon-arias.com/', title: 'Simon Arias | President/State Director at Arias Agencies', domain: 'simon-arias.com' },
      { position: 2, url: 'https://www.linkedin.com/in/simonarias', title: 'Simon Arias - American Income Life | LinkedIn', domain: 'linkedin.com' },
      { position: 3, url: 'https://x.com/simonaarias', title: 'Simon Arias (@simonAarias) / X', domain: 'x.com' },
      { position: 4, url: 'https://ariasagencies.com/', title: 'Arias | Independent Agent for AIL Insurance Company', domain: 'ariasagencies.com' },
      { position: 5, url: 'https://insurancenewsnet.com/innarticle/eeoc-takes-on-sexual-harassment-cases-against-pittsburgh-based-agency', title: 'EEOC takes on sexual harassment cases', domain: 'insurancenewsnet.com' },
      { position: 6, url: 'https://cloutrep.com/profile/simon-arias/', title: 'Simon Arias – Cloutrep', domain: 'cloutrep.com' },
      { position: 7, url: 'https://www.glassdoor.com/Reviews/Simon-Arias-Agency-Reviews-E252245.htm', title: 'Simon Arias Agency Reviews (150)', domain: 'glassdoor.com' },
      { position: 8, url: 'https://agency.nilife.com/united-states/new-york/white-plains/simon-arias', title: 'Simon Arias Life Insurance Agent', domain: 'nilife.com' },
      { position: 9, url: 'https://finance.yahoo.com/news/state-director-arias-agencies-simon-220500646.html', title: 'Arias Agencies Celebrates 16 Years', domain: 'finance.yahoo.com' },
      { position: 10, url: 'https://www.accessnewswire.com/newsroom/en/computers-technology-and-internet/state-director-of-arias-agencies-simon-arias-celebrates-16-years-o-827955', title: 'Arias Agencies Celebrates 16 Years', domain: 'accessnewswire.com' },
    ],
    'arias agencies': [
      { position: 1, url: 'https://ariasagencies.com/', title: 'Arias | Independent Agent for AIL Insurance Company', domain: 'ariasagencies.com' },
      { position: 2, url: 'https://www.glassdoor.com/Reviews/Simon-Arias-Agency-Reviews-E252245.htm', title: 'Simon Arias Agency Reviews', domain: 'glassdoor.com' },
      { position: 3, url: 'https://crediblelaw.com/arias-agencies-lawsuit/', title: 'Arias Agencies Lawsuit', domain: 'crediblelaw.com' },
      { position: 4, url: 'https://insurancenewsnet.com/innarticle/eeoc-takes-on-sexual-harassment-cases-against-pittsburgh-based-agency', title: 'EEOC takes on sexual harassment cases', domain: 'insurancenewsnet.com' },
      { position: 5, url: 'https://arias-agencies.pissedconsumer.com/review.html', title: 'Arias Agencies Reviews | PissedConsumer', domain: 'pissedconsumer.com' },
      { position: 6, url: 'https://www.linkedin.com/in/simonarias', title: 'Simon Arias - American Income Life | LinkedIn', domain: 'linkedin.com' },
      { position: 7, url: 'https://www.issuewire.com/what-does-the-future-hold-for-simon-arias-and-the-arias-organization-formerly-arias-agencies-1805392806420092', title: 'Future of Arias Organization', domain: 'issuewire.com' },
      { position: 8, url: 'https://insurancenewsnet.com/innarticle/amid-swirl-of-allegations-stock-drop-globe-life-execs-say-allegations-unfounded', title: 'Globe Life lawsuits swirl', domain: 'insurancenewsnet.com' },
      { position: 9, url: 'https://www.transition-strategies.com/news/2023/4/11/the-worst-sexual-harassment-case-ever', title: 'The Worst Sexual Harassment Case Ever?', domain: 'transition-strategies.com' },
      { position: 10, url: 'https://www.bbb.org/us/fl/tampa/profile/insurance-companies/american-income-life-insurance-company-arias-organization-0653-90279697', title: 'BBB Profile - Arias Organization', domain: 'bbb.org' },
    ],
    'arias organization': [
      { position: 1, url: 'https://ariasorganization.com/', title: 'Home - Arias Organization', domain: 'ariasorganization.com' },
      { position: 2, url: 'https://ariasorganization.com/about-us/', title: 'About Us - Arias Organization', domain: 'ariasorganization.com' },
      { position: 3, url: 'https://www.bbb.org/us/fl/tampa/profile/insurance-companies/american-income-life-insurance-company-arias-organization-0653-90279697', title: 'BBB Profile - Arias Organization', domain: 'bbb.org' },
      { position: 4, url: 'https://cloutrep.com/profile/simon-arias/', title: 'Simon Arias – Cloutrep', domain: 'cloutrep.com' },
      { position: 5, url: 'https://www.issuewire.com/what-does-the-future-hold-for-simon-arias-and-the-arias-organization-formerly-arias-agencies-1805392806420092', title: 'Future of Arias Organization', domain: 'issuewire.com' },
      { position: 6, url: 'https://simonarias.net/', title: 'Home - Simon Arias', domain: 'simonarias.net' },
      { position: 7, url: 'https://www.linkedin.com/in/simonarias', title: 'Simon Arias - American Income Life', domain: 'linkedin.com' },
      { position: 8, url: 'https://www.accessnewswire.com/newsroom/en/business-and-professional-services/simon-arias-on-the-power-of-internal-growth-for-external-success-890269', title: 'Simon Arias on the Power of Internal Growth', domain: 'accessnewswire.com' },
      { position: 9, url: 'https://fuzzypandaresearch.com/globe-life-american-income-life-david-zophin-steve-greer/', title: 'Globe Life - Insurance Fraud (Fuzzy Panda)', domain: 'fuzzypandaresearch.com' },
      { position: 10, url: 'https://ailvictims.com/news/', title: 'AIL Victims News', domain: 'ailvictims.com' },
    ],
  };

  async search(keyword: string): Promise<SerpResult[]> {
    const key = keyword.toLowerCase().trim();
    if (this.fixtures[key]) return this.fixtures[key];
    return [];
  }
}

export function getSerpProvider(): SerpProvider {
  const key = process.env.SERPAPI_KEY;
  if (key && key.length > 10) return new SerpApiProvider(key);
  return new StubSerpProvider();
}
