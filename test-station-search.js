const https = require('https');

let stationCache = null;

async function getStations() {
  if (stationCache) return stationCache;
  return new Promise((resolve) => {
    https.get({
      hostname: 'api.railradar.in',
      path: '/v1/lookup/stations',
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        const json = JSON.parse(data);
        if (json.success && json.data) {
          stationCache = Object.entries(json.data).map(([code, name]) => ({
            code,
            name: String(name).trim()
          }));
        }
        resolve(stationCache || []);
      });
    });
  });
}

async function searchAllStations(query) {
  const stations = await getStations();
  const q = query.trim().toLowerCase();
  if (!q) return stations.slice(0, 10);

  const exactCode = [];
  const startCode = [];
  const startName = [];
  const containsName = [];

  for (const s of stations) {
    const codeLow = s.code.toLowerCase();
    const nameLow = s.name.toLowerCase();

    if (codeLow === q) exactCode.push(s);
    else if (codeLow.startsWith(q)) startCode.push(s);
    else if (nameLow.startsWith(q)) startName.push(s);
    else if (nameLow.includes(q)) containsName.push(s);
  }

  return [...exactCode, ...startCode, ...startName, ...containsName].slice(0, 15);
}

(async () => {
  const start = Date.now();
  console.log('Building 10,586 station index...');
  const stations = await getStations();
  console.log(`Loaded ${stations.length} stations in ${Date.now() - start}ms`);

  for (const term of ['mumbai', 'delhi', 'surat', 'jaipur', 'patna', 'chennai', 'kanpur', 'varanasi', 'ndls', 'mmct']) {
    const res = await searchAllStations(term);
    console.log(`\nQuery "${term}" (${res.length} matches):`);
    res.slice(0, 5).forEach(s => console.log(`  [${s.code}] ${s.name}`));
  }
})();
