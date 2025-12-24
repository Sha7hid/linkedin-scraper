#!/usr/bin/env node

import { CompanyScraper } from './companyScraper.js';
import { ProfileScraper } from './profileScraper.js';
import { validateConfig } from './config.js';
import { saveToJSON, saveToCSV } from './utils.js';

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const params = {
    type: null,
    url: null,
    exportCsv: false,
    withEmails: false,
    companyDomain: null
  };

  args.forEach(arg => {
    if (arg.startsWith('--type=')) {
      params.type = arg.split('=')[1];
    } else if (arg.startsWith('--url=')) {
      params.url = arg.split('=')[1];
    } else if (arg === '--csv') {
      params.exportCsv = true;
    } else if (arg === '--with-emails') {
      params.withEmails = true;
    } else if (arg.startsWith('--domain=')) {
      params.companyDomain = arg.split('=')[1];
    }
  });

  return params;
}

/**
 * Display usage information
 */
function displayUsage() {
  console.log(`
LinkedIn Scraper - Usage Guide
==============================

Company Scraping:
  node src/index.js --type=company --url=COMPANY_URL [OPTIONS]
  
  Example:
  node src/index.js --type=company --url=https://www.linkedin.com/company/example-company/
  
  Options:
    --csv              Export results to CSV format
    --with-emails      Generate potential email patterns
    --domain=DOMAIN    Company domain for email generation (e.g., example.com)

Profile Scraping:
  node src/index.js --type=profile --url=PROFILE_URL [OPTIONS]
  
  Example:
  node src/index.js --type=profile --url=https://www.linkedin.com/in/example-user/
  
  Options:
    --csv              Export results to CSV format

Configuration:
  1. Copy .env.example to .env
  2. Add your LinkedIn cookies (li_at and JSESSIONID)
  3. Adjust rate limiting and other settings as needed

Notes:
  - Authentication cookies are required for best results
  - Rate limiting is applied automatically to avoid detection
  - Results are saved to the 'output' directory
  `);
}

/**
 * Main execution function
 */
async function main() {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   LinkedIn Company & Profile Scraper      ║');
  console.log('╚════════════════════════════════════════════╝\n');

  const params = parseArgs();

  // Validate arguments
  if (!params.type || !params.url) {
    displayUsage();
    process.exit(1);
  }

  if (!['company', 'profile'].includes(params.type)) {
    console.error('Error: type must be either "company" or "profile"');
    displayUsage();
    process.exit(1);
  }

  // Validate configuration
  const configValid = validateConfig();
  if (!configValid) {
    console.log('\n⚠️  Warning: Running without authentication may result in limited data\n');
  }

  try {
    let result;

    if (params.type === 'company') {
      const scraper = new CompanyScraper();

      if (params.withEmails && params.companyDomain) {
        result = await scraper.scrapeWithEmails(params.url, params.companyDomain);
      } else {
        result = await scraper.scrape(params.url);
      }

      // Save results
      const jsonPath = saveToJSON(result, 'company_data');

      if (params.exportCsv) {
        saveToCSV(result, 'company_data', 'company');
      }

      console.log('\n' + '='.repeat(50));
      console.log('Summary:');
      console.log('='.repeat(50));
      console.log(`Company: ${result.company.name}`);
      console.log(`Total Employees Extracted: ${result.totalEmployees}`);
      console.log(`Output File: ${jsonPath}`);
      console.log('='.repeat(50) + '\n');

    } else if (params.type === 'profile') {
      const scraper = new ProfileScraper();
      result = await scraper.scrape(params.url);

      // Save results
      const jsonPath = saveToJSON(result, 'profile_data');

      if (params.exportCsv) {
        saveToCSV(result, 'profile_data', 'profile');
      }

      console.log('\n' + '='.repeat(50));
      console.log('Summary:');
      console.log('='.repeat(50));
      console.log(`Name: ${result.name}`);
      console.log(`Headline: ${result.headline}`);
      console.log(`Location: ${result.location}`);
      console.log(`Experience Entries: ${result.experience.length}`);
      console.log(`Education Entries: ${result.education.length}`);
      console.log(`Skills: ${result.skills.length}`);
      console.log(`Output File: ${jsonPath}`);
      console.log('='.repeat(50) + '\n');
    }

    console.log('✓ Scraping completed successfully!\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nTroubleshooting tips:');
    console.error('1. Ensure your LinkedIn cookies are valid and up to date');
    console.error('2. Check if the URL is correct and accessible');
    console.error('3. Try running in non-headless mode (set HEADLESS=false in .env)');
    console.error('4. Reduce scraping speed by increasing REQUEST_DELAY in .env\n');
    process.exit(1);
  }
}

// Run if executed directly
const isDirectRun = (path) => {
  const currentFile = fileURLToPath(import.meta.url);
  return currentFile === path.resolve(process.argv[1]);
};

// We need to import fileURLToPath and path
import { fileURLToPath } from 'url';
import path from 'path';

if (process.argv[1] && (fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))) {
  main();
}

export { main };
