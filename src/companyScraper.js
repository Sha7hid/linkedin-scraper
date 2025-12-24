import { BrowserManager } from './browser.js';
import { config } from './config.js';
import {
  delay,
  sanitizeText,
  inferSeniority,
  inferDepartment,
  generateEmailPatterns,
  retryWithBackoff
} from './utils.js';

export class CompanyScraper {
  constructor() {
    this.browserManager = new BrowserManager();
  }

  /**
   * Main scraping function for company employees
   */
  async scrape(companyUrl) {
    console.log('\n=== Starting Company Scrape ===\n');

    try {
      await this.browserManager.initialize();
      const page = this.browserManager.page;

      // Navigate to company page with retry for 429s
      await retryWithBackoff(
        () => this.browserManager.navigateTo(companyUrl),
        config.maxRetries,
        5000 // Base delay for retries
      );

      // Extract company info
      const companyInfo = await this.extractCompanyInfo(page);
      console.log(`Company: ${companyInfo.name}`);

      // Navigate to people page with retry for 429s
      const peopleUrl = `${companyUrl}/people/`;
      await retryWithBackoff(
        () => this.browserManager.navigateTo(peopleUrl),
        config.maxRetries,
        5000
      );

      // Extract employees
      const employees = await this.extractEmployees(page);

      console.log(`\n✓ Extracted ${employees.length} employees`);

      return {
        company: companyInfo,
        employees: employees,
        scrapedAt: new Date().toISOString(),
        totalEmployees: employees.length
      };

    } catch (error) {
      console.error('Scraping failed:', error.message);
      throw error;
    } finally {
      await this.browserManager.close();
    }
  }

  /**
   * Extract basic company information
   */
  async extractCompanyInfo(page) {
    try {
      // Wait for company name
      await this.browserManager.waitForSelector('h1', 3000);

      const name = await this.browserManager.extractText('h1.org-top-card-summary__title');
      const industry = await this.browserManager.extractText('.org-top-card-summary__industry');
      const size = await this.browserManager.extractText('.org-top-card-summary__company-size');
      const location = await this.browserManager.extractText('.org-top-card-summary__headquarter');

      return {
        name: sanitizeText(name),
        industry: sanitizeText(industry),
        size: sanitizeText(size),
        location: sanitizeText(location)
      };
    } catch (error) {
      console.warn('Could not extract full company info');
      return { name: 'Unknown Company' };
    }
  }

  /**
   * Extract employee list from company people page
   */
  async extractEmployees(page) {
    const employees = [];
    let hasMore = true;
    let scrollAttempts = 0;
    const maxScrollAttempts = 10;

    console.log('Extracting employees...');

    while (hasMore && employees.length < config.maxEmployees && scrollAttempts < maxScrollAttempts) {
      // Scroll to load more employees
      await this.browserManager.autoScroll(3);
      scrollAttempts++;

      // Extract employee cards
      const newEmployees = await page.evaluate(() => {
        const cards = document.querySelectorAll('.org-people-profile-card__profile-info, .artdeco-entity-lockup, .scaffold-finite-scroll__content > li');
        const data = [];

        cards.forEach(card => {
          try {
            // Try multiple selectors for name
            let nameEl = card.querySelector('.org-people-profile-card__profile-title, .artdeco-entity-lockup__title, .entity-result__title-text a');
            const name = nameEl ? nameEl.textContent.trim() : '';

            // Try multiple selectors for title
            let titleEl = card.querySelector('.org-people-profile-card__profile-subtitle, .artdeco-entity-lockup__subtitle, .entity-result__primary-subtitle');
            const title = titleEl ? titleEl.textContent.trim() : '';

            // Try to get profile URL
            let linkEl = card.querySelector('a[href*="/in/"]');
            const profileUrl = linkEl ? linkEl.href : '';

            // Try to get location
            let locationEl = card.querySelector('.artdeco-entity-lockup__caption, .entity-result__secondary-subtitle');
            const location = locationEl ? locationEl.textContent.trim() : '';

            if (name && profileUrl && !data.find(e => e.profileUrl === profileUrl)) {
              data.push({ name, title, profileUrl, location });
            }
          } catch (e) {
            // Skip invalid cards
          }
        });

        return data;
      });

      // Add new unique employees
      newEmployees.forEach(emp => {
        if (!employees.find(e => e.profileUrl === emp.profileUrl)) {
          // Add bonus features
          emp.seniority = inferSeniority(emp.title);
          emp.department = inferDepartment(emp.title);

          employees.push(emp);
          console.log(`  ${employees.length}. ${emp.name} - ${emp.title}`);
        }
      });

      // Check if we should continue
      if (newEmployees.length === 0) {
        hasMore = false;
      }

      await delay(config.requestDelay);
    }

    return employees;
  }

  /**
   * Scrape with email pattern generation (bonus feature)
   */
  async scrapeWithEmails(companyUrl, companyDomain) {
    const result = await this.scrape(companyUrl);

    // Add email patterns for each employee
    result.employees = result.employees.map(emp => ({
      ...emp,
      potentialEmails: generateEmailPatterns(emp.name, companyDomain)
    }));

    return result;
  }
}