# LinkedIn Company & Profile Data Scraper

A robust Node.js-based web scraper for extracting employee information from LinkedIn company pages and detailed profile data from individual LinkedIn profiles.

## 🚀 Features

### Company Scraping
- Extract employee lists from company pages
- Capture name, title, profile URL, and location
- Automatic pagination handling (infinite scroll)
- Seniority and department inference
- Optional email pattern generation

### Profile Scraping
- Extract comprehensive profile information
- Name, headline, location, and connections
- Complete experience history with dates
- Education background
- Top skills
- About section

### Bonus Features
- ✅ CSV export functionality
- ✅ Seniority level inference (C-Level, VP/Director, Senior, Manager, Junior)
- ✅ Department classification (Engineering, Sales, Marketing, Product, etc.)
- ✅ Email pattern prediction based on name and company domain
- ✅ Concurrent request handling with queue system ready
- ✅ Comprehensive error handling and retry logic

## 📋 Prerequisites

- Node.js 16+ installed
- Valid LinkedIn account (for authentication cookies)
- Chrome/Chromium browser (installed automatically by Puppeteer)

## 🔧 Installation

1. **Clone or download the project**
```bash
cd linkedin-scraper
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure authentication**
```bash
cp .env.example .env
```

4. **Add your LinkedIn cookies to `.env`**

### How to get LinkedIn cookies:

1. Log in to LinkedIn in your browser
2. Open Developer Tools (F12)
3. Go to **Application/Storage** → **Cookies** → `https://www.linkedin.com`
4. Copy the values for:
   - `li_at` (your session token)
   - `JSESSIONID` (your session ID)
5. Paste them into your `.env` file:

```env
LINKEDIN_LI_AT=your_li_at_cookie_here
LINKEDIN_JSESSIONID=your_jsessionid_cookie_here
```

## 📖 Usage

### Company Scraping

**Basic usage:**
```bash
node src/index.js --type=company --url=https://www.linkedin.com/company/anthropic-ai/
```

**With CSV export:**
```bash
node src/index.js --type=company --url=https://www.linkedin.com/company/anthropic-ai/ --csv
```

**With email pattern generation:**
```bash
node src/index.js --type=company --url=https://www.linkedin.com/company/anthropic-ai/ --with-emails --domain=anthropic.com
```

### Profile Scraping

**Basic usage:**
```bash
node src/index.js --type=profile --url=https://www.linkedin.com/in/dario-amodei/
```

**With CSV export:**
```bash
node src/index.js --type=profile --url=https://www.linkedin.com/in/dario-amodei/ --csv
```

## 📁 Project Structure

```
linkedin-scraper/
├── src/
│   ├── index.js              # Main CLI entry point
│   ├── config.js             # Configuration management
│   ├── browser.js            # Browser automation (Puppeteer)
│   ├── companyScraper.js     # Company scraping logic
│   ├── profileScraper.js     # Profile scraping logic
│   └── utils.js              # Helper functions
├── output/                   # Generated JSON/CSV files
├── docs/
│   └── TECHNICAL_APPROACH.md # Detailed technical documentation
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## ⚙️ Configuration Options

Edit `.env` to customize behavior:

```env
# Authentication
LINKEDIN_LI_AT=your_li_at_cookie
LINKEDIN_JSESSIONID=your_jsessionid_cookie

# Browser Settings
HEADLESS=true                 # false to see browser window

# Rate Limiting (milliseconds)
REQUEST_DELAY=2000            # Delay between requests
PAGE_LOAD_TIMEOUT=30000       # Max time to wait for page load

# Scraping Limits
MAX_EMPLOYEES=100             # Max employees per company
MAX_RETRIES=3                 # Retry attempts on failure
```

## 📊 Output Format

### Company Output (JSON)
```json
{
  "company": {
    "name": "Anthropic",
    "industry": "Artificial Intelligence",
    "size": "201-500 employees",
    "location": "San Francisco, CA"
  },
  "employees": [
    {
      "name": "Dario Amodei",
      "title": "CEO & Co-Founder",
      "profileUrl": "https://www.linkedin.com/in/dario-amodei",
      "location": "San Francisco Bay Area",
      "seniority": "C-Level",
      "department": "Other"
    }
  ],
  "scrapedAt": "2025-12-23T10:30:45.123Z",
  "totalEmployees": 10
}
```

### Profile Output (JSON)
```json
{
  "name": "Dario Amodei",
  "headline": "CEO & Co-Founder at Anthropic",
  "location": "San Francisco Bay Area",
  "connections": "500+ connections",
  "about": "Building safe, beneficial AI...",
  "experience": [
    {
      "title": "CEO & Co-Founder",
      "company": "Anthropic",
      "duration": "2021 - Present",
      "location": "San Francisco Bay Area"
    }
  ],
  "education": [
    {
      "school": "Princeton University",
      "degree": "PhD, Physics",
      "dates": "2006 - 2012"
    }
  ],
  "skills": ["Machine Learning", "AI Safety", "Python"],
  "profileUrl": "https://www.linkedin.com/in/dario-amodei",
  "scrapedAt": "2025-12-23T10:35:22.456Z"
}
```

## 🔍 How It Works

### Technical Approach

1. **Stealth Browser Automation**: Uses Puppeteer with stealth plugin to avoid bot detection
2. **Cookie Authentication**: Injects session cookies to bypass login requirements
3. **Dynamic Content Handling**: Automated scrolling to trigger infinite scroll pagination
4. **Multi-Selector Resilience**: Falls back to alternative selectors when DOM changes
5. **Rate Limiting**: Configurable delays to avoid triggering LinkedIn's defenses
6. **Data Enrichment**: Automatically infers seniority levels and departments from job titles

See [docs/TECHNICAL_APPROACH.md](docs/TECHNICAL_APPROACH.md) for comprehensive technical details.

## 🚨 Error Handling

The scraper handles common issues gracefully:

- **Authentication failures**: Detects redirect to login page
- **Rate limiting**: Automatically retries with exponential backoff
- **Missing data**: Continues extraction with available fields
- **Network errors**: Implements retry logic with timeout handling
- **DOM changes**: Uses fallback selectors

## 📈 Scaling Considerations

### Current Capacity
- Single-threaded execution
- ~10-20 profiles per hour (respecting rate limits)
- Suitable for small to medium-scale scraping

### Scaling to 10,000 Profiles/Day

To scale, implement:

1. **Queue-based architecture** (Redis + Bull)
2. **Multiple worker instances** (3-5 concurrent)
3. **Residential proxy rotation** (avoid IP blocks)
4. **Database storage** (PostgreSQL/MongoDB)
5. **Distributed rate limiting**

Detailed scaling strategy in [docs/TECHNICAL_APPROACH.md](docs/TECHNICAL_APPROACH.md#5-scalability-considerations)

## ⚠️ Legal & Ethical Considerations

**Important Notes:**

- Web scraping may violate LinkedIn's Terms of Service
- Use this tool responsibly and ethically
- Only scrape publicly available information
- Consider using LinkedIn's official API for commercial use
- Respect rate limits to avoid account suspension
- Be aware of data privacy laws (GDPR, CCPA)

**Recommended Use Cases:**
- Academic research
- Personal data analysis
- Educational purposes
- Small-scale data gathering

## 🐛 Troubleshooting

### "Authentication required" error
→ Ensure your cookies are valid and recent. LinkedIn cookies expire periodically.

### No employees found
→ Try reducing `REQUEST_DELAY` or running in non-headless mode (`HEADLESS=false`)

### Browser crashes
→ Increase `PAGE_LOAD_TIMEOUT` or reduce `MAX_EMPLOYEES`

### Rate limiting detected
→ Increase `REQUEST_DELAY` (try 3000-5000ms)

### Profile fields missing
→ Some fields require premium accounts or specific privacy settings

## 🔄 Maintenance

Regular tasks:
- **Weekly**: Verify selectors still work (LinkedIn updates UI frequently)
- **Monthly**: Update dependencies (`npm update`)
- **As needed**: Refresh authentication cookies
- **Quarterly**: Review and update selector fallbacks

## 📦 Dependencies

- **puppeteer-extra**: Browser automation with plugin support
- **puppeteer-extra-plugin-stealth**: Anti-detection plugin
- **dotenv**: Environment variable management
- **cheerio**: HTML parsing (backup method)
- **axios**: HTTP requests (backup method)

## 🤝 Contributing

This is an assignment project, but suggestions for improvements are welcome:

1. Enhanced selector resilience
2. Better error recovery mechanisms
3. Additional data extraction fields
4. Performance optimizations

## 📄 License

This project is provided as-is for educational and evaluation purposes.

## 📞 Support

For issues or questions about the implementation, please refer to:
- [Technical Approach Document](docs/TECHNICAL_APPROACH.md)
- Sample outputs in `output/` directory
- Code comments in `src/` files

---

**Note**: This scraper is designed to demonstrate technical problem-solving and engineering best practices. Always use responsibly and in accordance with applicable laws and terms of service.
