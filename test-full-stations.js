const https = require('https');

function fetchStationLookup(query) {
  return new Promise((resolve) => {
    const path = query ? `/v1/lookup/stations?q=${encodeURIComponent(query)}` : `/v1/lookup/stations`;
    const req = https.get({
      hostname: 'api.railradar.in',
      path,
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { resolve(data); }
      });
    });
  });
}

(async () => {
  console.log('Testing full RailRadar station lookup:');
  const full = await fetchStationLookup();
  if (full.success && full.data) {
    const keys = Object.keys(full.data);
    console.log(`Total stations in RailRadar database: ${keys.length}`);
    console.log('Sample stations:', keys.slice(0, 15).map(k => `${k}: ${full.data[k]}`).join(', '));
  }

  console.log('\nTesting query lookup for "DELHI":');
  const del = await fetchStationLookup('DELHI');
  if (del.success && del.data) {
    const keys = Object.keys(del.data);
    console.log(`Matching "DELHI": ${keys.length} stations`);
    console.log(keys.slice(0, 10).map(k => `${k}: ${del.data[k]}`).join('\n'));
  }
})();
