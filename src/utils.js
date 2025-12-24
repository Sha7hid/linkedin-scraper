import fs from 'fs';
import path from 'path';

/**
 * Delay execution for specified milliseconds
 */
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Save data to JSON file
 */
export const saveToJSON = (data, filename) => {
  const outputDir = path.join(process.cwd(), 'output');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fullPath = path.join(outputDir, `${filename}_${timestamp}.json`);

  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
  console.log(`\n✓ Data saved to: ${fullPath}`);

  return fullPath;
};

/**
 * Export data to CSV format (bonus feature)
 */
export const saveToCSV = (data, filename, type = 'company') => {
  const outputDir = path.join(process.cwd(), 'output');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fullPath = path.join(outputDir, `${filename}_${timestamp}.csv`);

  let csvContent = '';

  if (type === 'company' && Array.isArray(data.employees)) {
    // CSV for company employees
    csvContent = 'Name,Title,Profile URL,Location\n';
    data.employees.forEach(emp => {
      csvContent += `"${emp.name}","${emp.title}","${emp.profileUrl}","${emp.location || ''}"\n`;
    });
  } else if (type === 'profile') {
    // CSV for profile data - flatten experience
    csvContent = 'Field,Value\n';
    csvContent += `"Name","${data.name}"\n`;
    csvContent += `"Headline","${data.headline}"\n`;
    csvContent += `"Location","${data.location}"\n`;
    csvContent += `"Connections","${data.connections}"\n`;
  }

  fs.writeFileSync(fullPath, csvContent);
  console.log(`✓ CSV saved to: ${fullPath}`);

  return fullPath;
};

/**
 * Retry a function with exponential backoff
 */
export const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;

      const delayMs = baseDelay * Math.pow(2, i);
      console.log(`Retry ${i + 1}/${maxRetries} after ${delayMs}ms...`);
      await delay(delayMs);
    }
  }
};

/**
 * Sanitize text from HTML elements
 */
export const sanitizeText = (text) => {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
};

/**
 * Extract LinkedIn ID from URL
 */
export const extractLinkedInId = (url) => {
  const match = url.match(/linkedin\.com\/(?:company|in)\/([^\/]+)/);
  return match ? match[1] : null;
};

/**
 * Infer seniority level from job title (bonus feature)
 */
export const inferSeniority = (title) => {
  if (!title) return 'unknown';

  const titleLower = title.toLowerCase();

  if (titleLower.includes('ceo') || titleLower.includes('chief') ||
    titleLower.includes('president') || titleLower.includes('founder')) {
    return 'C-Level';
  }

  if (titleLower.includes('vp') || titleLower.includes('vice president') ||
    titleLower.includes('director') || titleLower.includes('head of')) {
    return 'VP/Director';
  }

  if (titleLower.includes('senior') || titleLower.includes('sr.') ||
    titleLower.includes('lead') || titleLower.includes('principal')) {
    return 'Senior';
  }

  if (titleLower.includes('manager')) {
    return 'Manager';
  }

  if (titleLower.includes('junior') || titleLower.includes('jr.') ||
    titleLower.includes('associate') || titleLower.includes('intern')) {
    return 'Junior';
  }

  return 'Mid-Level';
};

/**
 * Infer department from job title (bonus feature)
 */
export const inferDepartment = (title) => {
  if (!title) return 'unknown';

  const titleLower = title.toLowerCase();

  if (titleLower.includes('engineer') || titleLower.includes('developer') ||
    titleLower.includes('software') || titleLower.includes('tech')) {
    return 'Engineering';
  }

  if (titleLower.includes('sales') || titleLower.includes('account')) {
    return 'Sales';
  }

  if (titleLower.includes('marketing') || titleLower.includes('brand') ||
    titleLower.includes('growth')) {
    return 'Marketing';
  }

  if (titleLower.includes('product') || titleLower.includes('pm')) {
    return 'Product';
  }

  if (titleLower.includes('design') || titleLower.includes('ux') ||
    titleLower.includes('ui')) {
    return 'Design';
  }

  if (titleLower.includes('hr') || titleLower.includes('people') ||
    titleLower.includes('talent') || titleLower.includes('recruiter')) {
    return 'Human Resources';
  }

  if (titleLower.includes('finance') || titleLower.includes('accounting')) {
    return 'Finance';
  }

  if (titleLower.includes('operations') || titleLower.includes('ops')) {
    return 'Operations';
  }

  return 'Other';
};

/**
 * Generate potential email patterns (bonus feature)
 */
export const generateEmailPatterns = (name, companyDomain) => {
  if (!name || !companyDomain) return [];

  const nameParts = name.toLowerCase().split(' ').filter(p => p.length > 0);
  if (nameParts.length < 2) return [];

  const firstName = nameParts[0];
  const lastName = nameParts[nameParts.length - 1];
  const firstInitial = firstName.charAt(0);
  const lastInitial = lastName.charAt(0);

  return [
    `${firstName}.${lastName}@${companyDomain}`,
    `${firstName}${lastName}@${companyDomain}`,
    `${firstInitial}${lastName}@${companyDomain}`,
    `${firstName}${lastInitial}@${companyDomain}`,
    `${firstInitial}.${lastName}@${companyDomain}`,
    `${lastName}.${firstName}@${companyDomain}`
  ];
};
