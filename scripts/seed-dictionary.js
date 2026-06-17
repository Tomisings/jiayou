const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables from .env.local
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
      }
    }
  }
} catch (e) {
  console.warn('Warning: Could not load .env.local file');
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set in your .env.local file.');
  process.exit(1);
}

const sb = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false }
});

async function main() {
  console.log('Fetching CC-CEDICT dictionary data from CDN (this is ~16MB)...');
  const res = await fetch('https://cdn.jsdelivr.net/npm/cedict-json@1.3.20251213/cedict.json');
  if (!res.ok) {
    throw new Error(`Failed to fetch dictionary data from CDN: ${res.statusText}`);
  }
  const dict = await res.json();
  console.log(`Successfully loaded ${dict.length.toLocaleString()} dictionary entries from CDN.`);

  console.log('Clearing existing dictionary entries in database...');
  const { error: clearError } = await sb.from('dictionary').delete().neq('id', 0);
  if (clearError) {
    console.error('Warning during clear operation:', clearError.message);
  }

  console.log('Seeding dictionary table in batches...');
  const batchSize = 2000;
  for (let i = 0; i < dict.length; i += batchSize) {
    const chunk = dict.slice(i, i + batchSize).map(item => ({
      simplified: item.simplified || '',
      traditional: item.traditional || '',
      pinyin: item.pinyin || '',
      english: Array.isArray(item.english) ? item.english.join('; ') : (item.english || '')
    }));

    const { error } = await sb.from('dictionary').insert(chunk);
    if (error) {
      console.error(`Error inserting batch starting at index ${i}:`, error.message);
      process.exit(1);
    }
    console.log(`Seeded ${Math.min(i + batchSize, dict.length).toLocaleString()} / ${dict.length.toLocaleString()} entries...`);
  }

  console.log('Seeding completed successfully! 🎉');
}

main().catch(err => {
  console.error('Fatal error during seeding:', err.message);
  process.exit(1);
});
