/**
 * fetchData.js — Fetches real Bangalore pincode data from api.postalpincode.in
 * 
 * Data source: https://api.postalpincode.in (India Post Pincode API)
 * This script iterates through Bangalore pincode ranges and saves results
 * to server/data/bangalore_pincodes.json for the seed script to consume.
 * 
 * Bangalore pincode ranges:
 *   560001–560117  (Bengaluru Urban/Rural core)
 *   562101–562162  (Bengaluru Rural / periphery)
 * 
 * Usage: npm run seed:fetch  (run from /server)
 */

const fs = require('fs');
const path = require('path');

const API_BASE = 'https://api.postalpincode.in/pincode';
const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'bangalore_pincodes.json');

// Bangalore pincode ranges to fetch
const PINCODE_RANGES = [
  { start: 560001, end: 560117 },
  { start: 562101, end: 562162 },
];

// Delay between API calls to be respectful (ms)
const DELAY_MS = 300;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchPincode(pincode) {
  const url = `${API_BASE}/${pincode}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`  ⚠ HTTP ${response.status} for ${pincode}`);
      return null;
    }
    const data = await response.json();
    return data;
  } catch (err) {
    console.warn(`  ⚠ Network error for ${pincode}: ${err.message}`);
    return null;
  }
}

function extractPostOffices(apiResponse, pincodeStr) {
  // API returns an array with one element: { Message, Status, PostOffice[] }
  if (!apiResponse || !Array.isArray(apiResponse) || apiResponse.length === 0) return [];
  
  const result = apiResponse[0];
  if (result.Status !== 'Success' || !result.PostOffice) return [];

  return result.PostOffice.map(po => ({
    pincode: pincodeStr,
    areaName: po.Name || '',
    taluk: po.Taluk || po.Block || '',
    district: po.District || '',
    state: po.State || 'Karnataka',
    division: po.Division || '',
    region: po.Region || '',
    officeType: po.BranchType || '',
    deliveryStatus: po.DeliveryStatus || '',
  }));
}

async function main() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  Bangalore Pincode Data Fetcher                 ║');
  console.log('║  Source: api.postalpincode.in (India Post)       ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log();

  const allRecords = [];
  let totalPincodes = 0;
  let foundPincodes = 0;

  for (const range of PINCODE_RANGES) {
    console.log(`\n📦 Fetching range ${range.start}–${range.end}...`);
    
    for (let code = range.start; code <= range.end; code++) {
      const pincodeStr = String(code);
      totalPincodes++;

      process.stdout.write(`  Fetching ${pincodeStr}... `);
      const apiData = await fetchPincode(pincodeStr);
      const offices = extractPostOffices(apiData, pincodeStr);

      if (offices.length > 0) {
        // Filter to only Karnataka/Bangalore entries
        const bangaloreOffices = offices.filter(o =>
          o.state === 'Karnataka' && 
          (o.district.toLowerCase().includes('bangal') || 
           o.district.toLowerCase().includes('bengal') ||
           o.district.toLowerCase().includes('ramanagara') ||
           o.district.toLowerCase().includes('chikkaballapur'))
        );

        if (bangaloreOffices.length > 0) {
          allRecords.push(...bangaloreOffices);
          foundPincodes++;
          console.log(`✅ ${bangaloreOffices.length} office(s)`);
        } else {
          console.log(`⬚ not Bangalore district`);
        }
      } else {
        console.log(`⬚ no data`);
      }

      await sleep(DELAY_MS);
    }
  }

  // Ensure data directory exists
  const dataDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Write to file
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allRecords, null, 2), 'utf-8');

  console.log('\n════════════════════════════════════════');
  console.log(`Total pincodes checked : ${totalPincodes}`);
  console.log(`Pincodes with data     : ${foundPincodes}`);
  console.log(`Total post offices     : ${allRecords.length}`);
  console.log(`Output file            : ${OUTPUT_FILE}`);
  console.log('════════════════════════════════════════');
  console.log('\n✅ Done! Now run: npm run seed');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
