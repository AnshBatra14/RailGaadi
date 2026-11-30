const https = require('https');

const endpoints = [
  { label: 'Train Details', path: '/v1/trains/12951' },
  { label: 'Live Status', path: '/v1/trains/12951/live' },
  { label: 'Route', path: '/v1/trains/12951/route' },
  { label: 'Lookup', path: '/v1/lookup/trains?q=rajdhani' },
];

function fetchEndpoint(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.railradar.in',
      path,
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    };
    let data = '';
    const req = https.get(options, res => {
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ path, status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { resolve({ path, status: res.statusCode, body: data.slice(0, 500) }); }
      });
    });
    req.on('error', err => resolve({ path, error: err.message }));
    req.setTimeout(8000, () => { req.destroy(); resolve({ path, error: 'timeout' }); });
  });
}

(async () => {
  for (const ep of endpoints) {
    console.log('\n========== ' + ep.label + ' ==========');
    const result = await fetchEndpoint(ep.path);
    console.log('Status:', result.status);
    console.log(JSON.stringify(result.body, null, 2).slice(0, 2000));
  }
})();
