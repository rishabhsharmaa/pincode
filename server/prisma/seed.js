/**
 * seed.js — Seeds the database from the fetched bangalore_pincodes.json
 * 
 * Prerequisites: Run `npm run seed:fetch` first to download real data
 * from api.postalpincode.in, OR place your own JSON file at
 * server/data/bangalore_pincodes.json
 * 
 * Usage: npm run seed  (from /server)
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();
const DATA_FILE = path.join(__dirname, '..', 'data', 'bangalore_pincodes.json');

async function main() {
  console.log('🌱 Bangalore Pincode Explorer — Database Seeder');
  console.log('================================================\n');

  // Check if data file exists
  if (!fs.existsSync(DATA_FILE)) {
    console.error('❌ Data file not found:', DATA_FILE);
    console.error('   Run "npm run seed:fetch" first to download data from api.postalpincode.in');
    process.exit(1);
  }

  const rawData = fs.readFileSync(DATA_FILE, 'utf-8');
  const records = JSON.parse(rawData);

  if (!Array.isArray(records) || records.length === 0) {
    console.error('❌ Data file is empty or invalid.');
    process.exit(1);
  }

  console.log(`📄 Loaded ${records.length} records from ${path.basename(DATA_FILE)}`);

  // Clear existing data
  const deleted = await prisma.pincode.deleteMany();
  console.log(`🗑  Cleared ${deleted.count} existing records`);

  // Insert in batches for performance
  const BATCH_SIZE = 100;
  let inserted = 0;

  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE).map(r => ({
      pincode: String(r.pincode),
      areaName: r.areaName || '',
      taluk: r.taluk || '',
      district: r.district || 'Bangalore',
      state: r.state || 'Karnataka',
      division: r.division || '',
      region: r.region || '',
      officeType: r.officeType || '',
      deliveryStatus: r.deliveryStatus || '',
    }));

    await prisma.pincode.createMany({ data: batch });
    inserted += batch.length;
    process.stdout.write(`\r   Inserted ${inserted}/${records.length} records...`);
  }

  console.log(`\n\n✅ Successfully seeded ${inserted} records`);

  // Print summary stats
  const uniquePincodes = await prisma.pincode.groupBy({ by: ['pincode'] });
  const uniqueTaluks = await prisma.pincode.groupBy({ by: ['taluk'] });
  const uniqueDistricts = await prisma.pincode.groupBy({ by: ['district'] });

  console.log('\n📊 Database Summary:');
  console.log(`   Unique pincodes  : ${uniquePincodes.length}`);
  console.log(`   Unique taluks    : ${uniqueTaluks.length}`);
  console.log(`   Unique districts : ${uniqueDistricts.length}`);
  console.log(`   Total records    : ${inserted}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('\n❌ Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
