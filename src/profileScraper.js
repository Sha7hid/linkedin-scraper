import { BrowserManager } from './browser.js';
import { delay, sanitizeText } from './utils.js';

export class ProfileScraper {
  constructor() {
    this.browserManager = new BrowserManager();
  }

  /**
   * Main scraping function for individual profile
   */
  async scrape(profileUrl) {
    console.log('\n=== Starting Profile Scrape ===\n');

    try {
      await this.browserManager.initialize();
      const page = this.browserManager.page;

      // Navigate to profile page
      await this.browserManager.navigateTo(profileUrl);

      // Scroll to load all sections
      await this.browserManager.autoScroll(15);

      // Extract all profile data
      const profileData = {
        name: await this.extractName(page),
        headline: await this.extractHeadline(page),
        location: await this.extractLocation(page),
        connections: await this.extractConnections(page),
        about: await this.extractAbout(page),
        experience: await this.extractExperience(page),
        education: await this.extractEducation(page),
        skills: await this.extractSkills(page),
        profileUrl: profileUrl,
        scrapedAt: new Date().toISOString()
      };

      console.log(`\n✓ Profile scraped: ${profileData.name}`);

      return profileData;

    } catch (error) {
      console.error('Profile scraping failed:', error.message);
      throw error;
    } finally {
      await this.browserManager.close();
    }
  }

  /**
   * Extract profile name
   */
  async extractName(page) {
    const selectors = [
      'h1.text-heading-xlarge',
      '.pv-text-details__left-panel h1',
      '.ph5 h1'
    ];

    for (const selector of selectors) {
      const text = await this.browserManager.extractText(selector);
      if (text) return sanitizeText(text);
    }

    return 'Unknown';
  }

  /**
   * Extract headline
   */
  async extractHeadline(page) {
    const selectors = [
      '.text-body-medium.break-words',
      '.pv-text-details__left-panel .text-body-medium',
      'div.text-body-medium:not(.break-words)'
    ];

    for (const selector of selectors) {
      const text = await this.browserManager.extractText(selector);
      if (text) return sanitizeText(text);
    }

    return '';
  }

  /**
   * Extract location
   */
  async extractLocation(page) {
    const selectors = [
      '.text-body-small.inline.t-black--light.break-words',
      '.pv-text-details__left-panel .text-body-small',
      'span.text-body-small.inline.t-black--light'
    ];

    for (const selector of selectors) {
      const text = await this.browserManager.extractText(selector);
      if (text) return sanitizeText(text);
    }

    return '';
  }

  /**
   * Extract connections count
   */
  async extractConnections(page) {
    try {
      const text = await page.evaluate(() => {
        const elements = document.querySelectorAll('span.t-black--light');
        for (const el of elements) {
          if (el.textContent.includes('connection')) {
            return el.textContent;
          }
        }
        return '';
      });

      return sanitizeText(text);
    } catch (error) {
      return '';
    }
  }

  /**
   * Extract about section
   */
  async extractAbout(page) {
    try {
      const about = await page.evaluate(() => {
        // Look for about section
        const aboutSection = document.querySelector('#about');
        if (!aboutSection) return '';

        // Find the parent section and get the content
        const parentSection = aboutSection.closest('section');
        if (!parentSection) return '';

        const content = parentSection.querySelector('.inline-show-more-text');
        return content ? content.textContent.trim() : '';
      });

      return sanitizeText(about);
    } catch (error) {
      return '';
    }
  }

  /**
   * Extract experience
   */
  async extractExperience(page) {
    try {
      await delay(1000);

      const experience = await page.evaluate(() => {
        const experiences = [];

        // Find experience section
        const expSection = document.querySelector('#experience');
        if (!expSection) return experiences;

        const parentSection = expSection.closest('section');
        if (!parentSection) return experiences;

        // Get all experience items
        const items = parentSection.querySelectorAll('ul > li.artdeco-list__item');

        items.forEach(item => {
          try {
            const titleEl = item.querySelector('.mr1.t-bold span[aria-hidden="true"]');
            const companyEl = item.querySelector('.t-14.t-normal span[aria-hidden="true"]');
            const durationEl = item.querySelector('.t-14.t-normal.t-black--light span[aria-hidden="true"]');
            const locationEl = item.querySelector('.t-14.t-normal.t-black--light:not(:first-child) span[aria-hidden="true"]');

            const title = titleEl ? titleEl.textContent.trim() : '';
            const company = companyEl ? companyEl.textContent.trim() : '';
            const duration = durationEl ? durationEl.textContent.trim() : '';
            const location = locationEl ? locationEl.textContent.trim() : '';

            if (title || company) {
              experiences.push({
                title,
                company,
                duration,
                location
              });
            }
          } catch (e) {
            // Skip invalid items
          }
        });

        return experiences;
      });

      console.log(`  Found ${experience.length} experience entries`);
      return experience;

    } catch (error) {
      console.warn('Could not extract experience');
      return [];
    }
  }

  /**
   * Extract education
   */
  async extractEducation(page) {
    try {
      const education = await page.evaluate(() => {
        const educationList = [];

        // Find education section
        const eduSection = document.querySelector('#education');
        if (!eduSection) return educationList;

        const parentSection = eduSection.closest('section');
        if (!parentSection) return educationList;

        // Get all education items
        const items = parentSection.querySelectorAll('ul > li.artdeco-list__item');

        items.forEach(item => {
          try {
            const schoolEl = item.querySelector('.mr1.t-bold span[aria-hidden="true"]');
            const degreeEl = item.querySelector('.t-14.t-normal span[aria-hidden="true"]');
            const datesEl = item.querySelector('.t-14.t-normal.t-black--light span[aria-hidden="true"]');

            const school = schoolEl ? schoolEl.textContent.trim() : '';
            const degree = degreeEl ? degreeEl.textContent.trim() : '';
            const dates = datesEl ? datesEl.textContent.trim() : '';

            if (school) {
              educationList.push({
                school,
                degree,
                dates
              });
            }
          } catch (e) {
            // Skip invalid items
          }
        });

        return educationList;
      });

      console.log(`  Found ${education.length} education entries`);
      return education;

    } catch (error) {
      console.warn('Could not extract education');
      return [];
    }
  }

  /**
   * Extract skills
   */
  async extractSkills(page) {
    try {
      // Click "Show all skills" button if exists
      try {
        await page.evaluate(() => {
          const showAllBtn = Array.from(document.querySelectorAll('button')).find(
            btn => btn.textContent.includes('Show all') && btn.textContent.includes('skill')
          );
          if (showAllBtn) showAllBtn.click();
        });
        await delay(2000);
      } catch (e) {
        // Button might not exist
      }

      const skills = await page.evaluate(() => {
        const skillsList = [];

        // Find skills section
        const skillsSection = document.querySelector('#skills');
        if (!skillsSection) return skillsList;

        const parentSection = skillsSection.closest('section');
        if (!parentSection) return skillsList;

        // Get all skill items
        const items = parentSection.querySelectorAll('.hoverable-link-text span[aria-hidden="true"]');

        items.forEach(item => {
          const skill = item.textContent.trim();
          if (skill && !skillsList.includes(skill)) {
            skillsList.push(skill);
          }
        });

        return skillsList;
      });

      console.log(`  Found ${skills.length} skills`);
      return skills.slice(0, 20); // Limit to top 20 skills

    } catch (error) {
      console.warn('Could not extract skills');
      return [];
    }
  }
}
