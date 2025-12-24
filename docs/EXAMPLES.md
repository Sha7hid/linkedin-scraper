# LinkedIn Scraper - Usage Examples

This document provides practical examples for different scraping scenarios.

## Table of Contents
- [Basic Examples](#basic-examples)
- [Advanced Examples](#advanced-examples)
- [Batch Processing](#batch-processing)
- [Error Handling](#error-handling)
- [Output Processing](#output-processing)

---

## Basic Examples

### Example 1: Scrape Company Employees

```bash
node src/index.js \
  --type=company \
  --url=https://www.linkedin.com/company/anthropic-ai/
```

**Expected Output:**
```
=== Starting Company Scrape ===
Initializing browser...
✓ Browser initialized
✓ Authentication cookies injected
Navigating to: https://www.linkedin.com/company/anthropic-ai/
Company: Anthropic
Extracting employees...
  1. Dario Amodei - CEO & Co-Founder
  2. Daniela Amodei - President & Co-Founder
  ...
✓ Extracted 45 employees
✓ Data saved to: output/company_data_2025-12-23T10-30-45-123Z.json
```

### Example 2: Scrape Individual Profile

```bash
node src/index.js \
  --type=profile \
  --url=https://www.linkedin.com/in/dario-amodei/
```

**Expected Output:**
```
=== Starting Profile Scrape ===
Initializing browser...
✓ Browser initialized
Navigating to: https://www.linkedin.com/in/dario-amodei/
  Found 4 experience entries
  Found 2 education entries
  Found 15 skills
✓ Profile scraped: Dario Amodei
✓ Data saved to: output/profile_data_2025-12-23T10-35-22-456Z.json
```

---

## Advanced Examples

### Example 3: Company Scraping with Email Generation

```bash
node src/index.js \
  --type=company \
  --url=https://www.linkedin.com/company/anthropic-ai/ \
  --with-emails \
  --domain=anthropic.com
```

**Output includes email patterns:**
```json
{
  "name": "Dario Amodei",
  "title": "CEO & Co-Founder",
  "profileUrl": "https://www.linkedin.com/in/dario-amodei",
  "potentialEmails": [
    "dario.amodei@anthropic.com",
    "darioamodei@anthropic.com",
    "damodei@anthropic.com",
    "darioa@anthropic.com"
  ]
}
```

### Example 4: Export to CSV

```bash
node src/index.js \
  --type=company \
  --url=https://www.linkedin.com/company/anthropic-ai/ \
  --csv
```

**Generates two files:**
- `company_data_TIMESTAMP.json` - Full JSON output
- `company_data_TIMESTAMP.csv` - CSV for Excel/Google Sheets

**CSV Format:**
```csv
Name,Title,Profile URL,Location
Dario Amodei,CEO & Co-Founder,https://www.linkedin.com/in/dario-amodei,San Francisco Bay Area
Daniela Amodei,President & Co-Founder,https://www.linkedin.com/in/daniela-amodei,San Francisco Bay Area
```

### Example 5: Combined Options

```bash
node src/index.js \
  --type=company \
  --url=https://www.linkedin.com/company/openai/ \
  --csv \
  --with-emails \
  --domain=openai.com
```

---

## Batch Processing

### Example 6: Process Multiple Companies

Create a bash script `scrape_companies.sh`:

```bash
#!/bin/bash

COMPANIES=(
  "https://www.linkedin.com/company/anthropic-ai/"
  "https://www.linkedin.com/company/openai/"
  "https://www.linkedin.com/company/google-deepmind/"
)

for company in "${COMPANIES[@]}"; do
  echo "Processing: $company"
  node src/index.js --type=company --url="$company" --csv
  
  # Wait between companies to avoid rate limiting
  echo "Waiting 30 seconds before next company..."
  sleep 30
done

echo "Batch processing complete!"
```

Run with:
```bash
chmod +x scrape_companies.sh
./scrape_companies.sh
```

### Example 7: Process Multiple Profiles

Create `scrape_profiles.sh`:

```bash
#!/bin/bash

PROFILES=(
  "https://www.linkedin.com/in/dario-amodei/"
  "https://www.linkedin.com/in/sam-altman/"
  "https://www.linkedin.com/in/demis-hassabis/"
)

for profile in "${PROFILES[@]}"; do
  echo "Processing: $profile"
  node src/index.js --type=profile --url="$profile"
  
  # Respect rate limits
  sleep 20
done
```

---

## Error Handling

### Example 8: Handling Authentication Errors

If you see:
```
Error: Authentication required - please provide valid cookies
```

**Solution:**
1. Check if cookies are set in `.env`
2. Verify cookies are not expired (log in to LinkedIn again)
3. Copy fresh `li_at` and `JSESSIONID` values

### Example 9: Handling Rate Limits

If scraping is too fast:
```bash
# Edit .env file
REQUEST_DELAY=5000  # Increase to 5 seconds
MAX_EMPLOYEES=50    # Reduce employees per scrape
```

Then run with slower settings:
```bash
node src/index.js --type=company --url=YOUR_URL
```

### Example 10: Running in Visible Mode (Debugging)

See what the browser is doing:
```bash
# Edit .env
HEADLESS=false

# Run scraper
node src/index.js --type=profile --url=YOUR_URL
```

This opens a visible Chrome window so you can:
- See if CAPTCHA appears
- Verify authentication works
- Debug selector issues

---

## Output Processing

### Example 11: Filtering by Seniority Level

Extract JSON data using Node.js:

```javascript
// filter_by_seniority.js
import fs from 'fs';

const data = JSON.parse(fs.readFileSync('output/company_data_TIMESTAMP.json'));

const seniorLeadership = data.employees.filter(emp => 
  emp.seniority === 'C-Level' || emp.seniority === 'VP/Director'
);

console.log('Senior Leadership:');
seniorLeadership.forEach(emp => {
  console.log(`${emp.name} - ${emp.title}`);
});
```

Run:
```bash
node filter_by_seniority.js
```

### Example 12: Filtering by Department

```javascript
// filter_by_department.js
import fs from 'fs';

const data = JSON.parse(fs.readFileSync('output/company_data_TIMESTAMP.json'));

const engineers = data.employees.filter(emp => 
  emp.department === 'Engineering'
);

console.log(`Found ${engineers.length} engineers`);
```

### Example 13: Converting to Different Formats

Using `jq` command-line tool:

**Extract just names and titles:**
```bash
cat output/company_data_TIMESTAMP.json | jq '.employees[] | {name, title}'
```

**Count employees by department:**
```bash
cat output/company_data_TIMESTAMP.json | jq '.employees | group_by(.department) | .[] | {department: .[0].department, count: length}'
```

**Export to CSV manually:**
```bash
cat output/company_data_TIMESTAMP.json | jq -r '.employees[] | [.name, .title, .location] | @csv' > custom_export.csv
```

---

## Real-World Scenarios

### Scenario 1: Recruiting Pipeline

**Goal:** Build a list of senior engineers at target companies

```bash
# Scrape company
node src/index.js \
  --type=company \
  --url=https://www.linkedin.com/company/target-company/ \
  --csv

# Filter results
cat output/company_data_*.json | jq '.employees[] | 
  select(.department == "Engineering" and 
         (.seniority == "Senior" or .seniority == "VP/Director"))'
```

### Scenario 2: Market Research

**Goal:** Analyze company structure and team sizes

```bash
# Scrape multiple competitors
./scrape_companies.sh

# Analyze results
for file in output/company_data_*.json; do
  company=$(cat $file | jq -r '.company.name')
  total=$(cat $file | jq '.totalEmployees')
  echo "$company: $total employees"
done
```

### Scenario 3: Profile Deep Dive

**Goal:** Research a potential hire's background

```bash
node src/index.js \
  --type=profile \
  --url=https://www.linkedin.com/in/candidate-name/

# Review output
cat output/profile_data_*.json | jq '{
  name, 
  headline, 
  experience: .experience[0:3],
  skills: .skills[0:10]
}'
```

---

## Performance Optimization

### Example 14: Faster Scraping (Higher Risk)

```bash
# Edit .env
REQUEST_DELAY=1000      # Reduce to 1 second (risky!)
MAX_EMPLOYEES=200       # Increase limit
HEADLESS=true          # Headless is faster

node src/index.js --type=company --url=YOUR_URL
```

**Warning:** This increases detection risk!

### Example 15: Conservative Scraping (Safer)

```bash
# Edit .env
REQUEST_DELAY=5000      # 5 seconds between requests
MAX_EMPLOYEES=50        # Lower limit
HEADLESS=false         # Run visible to monitor

node src/index.js --type=company --url=YOUR_URL
```

**Best for:** Long-term scraping without account risk

---

## Troubleshooting Examples

### No Data Extracted

```bash
# Check if URL is correct
node src/index.js --type=company --url=https://www.linkedin.com/company/WRONG-URL/
# Error: Company not found

# Run in visible mode to debug
# Edit .env: HEADLESS=false
node src/index.js --type=company --url=YOUR_URL
```

### Incomplete Profiles

Some fields missing? This is normal due to:
- Privacy settings (user hid information)
- Premium-only content
- LinkedIn A/B testing different UIs

**Solution:** The scraper extracts what's publicly available.

---

## Tips & Best Practices

1. **Always start with small batches** - Test with 1-2 profiles first
2. **Respect rate limits** - Don't scrape too aggressively
3. **Verify cookies regularly** - They expire frequently
4. **Use CSV for analysis** - Easier to work with in Excel/Sheets
5. **Monitor output files** - Check data quality after each run
6. **Keep backups** - Save important scraping results
7. **Update selectors** - LinkedIn changes UI frequently

---

## Next Steps

- Read [Technical Approach Document](docs/TECHNICAL_APPROACH.md) for architecture details
- Modify `src/utils.js` to customize data enrichment
- Implement queue system for large-scale scraping (see Technical Approach)
- Add database storage instead of JSON files

---

**Remember:** Use responsibly and ethically!
