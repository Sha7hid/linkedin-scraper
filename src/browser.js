import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { config } from './config.js';
import { delay } from './utils.js';

// Add stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

export class BrowserManager {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  /**
   * Initialize browser and page
   */
  async initialize() {
    console.log('Initializing browser...');

    this.browser = await puppeteer.launch({
      headless: config.headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    this.page = await this.browser.newPage();

    // Set random user agent from rotation list
    const randomUA = config.userAgents[Math.floor(Math.random() * config.userAgents.length)];
    await this.page.setUserAgent(randomUA);
    console.log(`Using User-Agent: ${randomUA.substring(0, 50)}...`);

    // Set viewport
    await this.page.setViewport({ width: 1920, height: 1080 });

    // Set extra headers
    await this.page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Referer': 'https://www.google.com/'
    });

    // Random mouse movement to simulate human
    await this.simulateHumanActivity();

    // Inject LinkedIn cookies if available
    if (config.cookies.li_at && config.cookies.JSESSIONID) {
      await this.injectCookies();
    }

    console.log('✓ Browser initialized');
    return this.page;
  }

  /**
   * Inject authentication cookies
   */
  async injectCookies() {
    const cookies = [
      {
        name: 'li_at',
        value: config.cookies.li_at,
        domain: '.linkedin.com',
        path: '/',
        httpOnly: true,
        secure: true
      },
      {
        name: 'JSESSIONID',
        value: config.cookies.JSESSIONID,
        domain: '.linkedin.com',
        path: '/',
        httpOnly: true,
        secure: true
      }
    ];

    await this.page.setCookie(...cookies);
    console.log('✓ Authentication cookies injected');
  }

  /**
   * Navigate to URL with retry logic
   */
  async navigateTo(url, waitUntil = 'networkidle2') {
    console.log(`Navigating to: ${url}`);

    try {
      // Human-like pause before navigation
      await delay(1000 + Math.random() * 2000);

      const response = await this.page.goto(url, {
        waitUntil,
        timeout: config.pageLoadTimeout
      });

      // Check status code
      if (response && response.status() === 429) {
        console.warn('HTTP 429: Rate limit hit (Status Code). Waiting for cooldown...');
        const cooldown = 90000 + Math.random() * 60000;
        await delay(cooldown, false);
        throw new Error('HTTP 429: Too Many Requests detected.');
      }

      // Randomized wait after load
      await delay(config.requestDelay, true);

      // Check for 429 Specifically
      const content = await this.page.content();
      if (content.includes('Too Many Requests') || content.includes('429')) {
        console.warn('HTTP 429: Rate limit hit. Waiting for cooldown...');
        // Wait for a longer period (randomized 60-120 seconds)
        const cooldown = 60000 + Math.random() * 60000;
        await delay(cooldown, false);
        throw new Error('HTTP 429: Too Many Requests detected.');
      }

      // Check if we hit a login wall or captcha
      const currentUrl = this.page.url();
      if (currentUrl.includes('/authwall') || currentUrl.includes('/login')) {
        throw new Error('Authentication required - please provide valid cookies');
      }

      return true;
    } catch (error) {
      if (error.message.includes('ERR_TOO_MANY_REDIRECTS')) {
        console.error('\n[ERROR] Redirect Loop Detected!');
        console.error('LinkedIn is redirecting you too many times. This usually means:');
        console.error('1. Your session/cookies (li_at, JSESSIONID) are expired or invalid');
        console.error('2. You have been flagged for unusual activity\n');
        throw new Error('net::ERR_TOO_MANY_REDIRECTS - Authentication cookies likely expired');
      }

      console.error(`Navigation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Scroll page to load dynamic content
   */
  async autoScroll(maxScrolls = 10) {
    await this.page.evaluate(async (maxScrolls) => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        let scrollCount = 0;

        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          // Randomized distance
          const distance = 200 + Math.floor(Math.random() * 200);
          window.scrollBy(0, distance);
          totalHeight += distance;
          scrollCount++;

          if (totalHeight >= scrollHeight || scrollCount >= maxScrolls) {
            clearInterval(timer);
            resolve();
          }
        }, 300 + Math.random() * 500); // Randomized interval
      });
    }, maxScrolls);

    await delay(1500, true);
  }

  /**
   * Simulate random mouse movements and interactions
   */
  async simulateHumanActivity() {
    try {
      const { width, height } = this.page.viewport();

      // Perform 3-5 random mouse movements
      const movements = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < movements; i++) {
        const x = Math.floor(Math.random() * width);
        const y = Math.floor(Math.random() * height);
        await this.page.mouse.move(x, y, { steps: 10 });
        await delay(500 + Math.random() * 1000);
      }
    } catch (error) {
      console.warn('Failed to simulate human activity');
    }
  }

  /**
   * Wait for selector with timeout
   */
  async waitForSelector(selector, timeout = 10000) {
    try {
      await this.page.waitForSelector(selector, { timeout });
      return true;
    } catch (error) {
      console.warn(`Selector not found: ${selector}`);
      return false;
    }
  }

  /**
   * Extract text from selector
   */
  async extractText(selector) {
    try {
      const element = await this.page.$(selector);
      if (!element) return '';

      const text = await this.page.evaluate(el => el.textContent, element);
      return text ? text.trim() : '';
    } catch (error) {
      return '';
    }
  }

  /**
   * Extract multiple elements
   */
  async extractMultiple(selector) {
    try {
      const elements = await this.page.$$(selector);
      return elements;
    } catch (error) {
      return [];
    }
  }

  /**
   * Close browser
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('✓ Browser closed');
    }
  }
}
