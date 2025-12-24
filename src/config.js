import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Authentication
  cookies: {
    li_at: process.env.LINKEDIN_LI_AT || 'AQEDATjYZBcDoCK2AAABm07TUf8AAAGbct_V_04Agu8taFn1qtfnodX-SsiyzUwRSe_iappSgk45nLmUy9730rRJjAzD68YpCfMJFDCM1u4iQbNqphktKkpnFnoBnVnMzTDgI6DYmhiaa-WDzTCy1oJh',
    JSESSIONID: process.env.LINKEDIN_JSESSIONID || 'ajax:7890247416706904420'
  },

  // Browser settings
  headless: process.env.HEADLESS === 'true',

  // Rate limiting
  requestDelay: parseInt(process.env.REQUEST_DELAY) || 5000,
  pageLoadTimeout: parseInt(process.env.PAGE_LOAD_TIMEOUT) || 60000,

  // Scraping limits
  maxEmployees: parseInt(process.env.MAX_EMPLOYEES) || 50,
  maxRetries: parseInt(process.env.MAX_RETRIES) || 5,

  // User agents for rotation
  userAgents: [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/121.0'
  ],
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

export const validateConfig = () => {
  const isDefaultLiAt = config.cookies.li_at === 'AQEDATjYZBcBUtLYAAABm0s5lvUAAAGbb0Ya9U4Ai5y6OnKMYA8GB6nZVqWgFWKv_HK70YSM6CDBSiNr9nPgUr0UfNf3qpjfbL7PPo4uuJV_rs8bS6k6h_Fok7yBM_FM699UlwDv3lLEnKnCViarVHuq';
  const isDefaultJsession = config.cookies.JSESSIONID === 'ajax:1820649593510010906';

  if (!process.env.LINKEDIN_LI_AT || !process.env.LINKEDIN_JSESSIONID) {
    console.warn('\n⚠️  WARNING: LinkedIn cookies not found in .env file.');
    console.warn('The scraper is falling back to default/hardcoded cookies which are likely EXPIRED.');
    console.warn('Please update your .env file with fresh LINKEDIN_LI_AT and LINKEDIN_JSESSIONID.\n');
    return false;
  }

  if (isDefaultLiAt || isDefaultJsession) {
    console.warn('\n⚠️  WARNING: Using default/hardcoded cookies. Authentication will likely fail.');
    return false;
  }

  return true;
};
