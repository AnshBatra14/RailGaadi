const https = require('https');

function testEndpoint(path) {
  return new Promise((resolve) => {
    const req = https.get({
      hostname: 'api.railradar.in',
      path,
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ path, status: res.statusCode, data: JSON.parse(data) }); }
        catch (e) { resolve({ path, status: res.statusCode, data: data.slice(0, 300) }); }
      });
    });
  });
}

(async () => {
  const paths = [
    '/v1/lookup/stations?q=mum',
    '/v1/stations/search?q=mum',
    '/v1/stations?q=mum',
    '/v1/lookup/station?q=mum',
    '/v1/search/stations?q=mum',
    '/v1/lookup?type=station&q=mum'
  ];

  for (const p of paths) {
    const res = await testEndpoint(p);
    console.log(`Path: ${p} | Status: ${res.status}`);
    if (res.status === 200) {
      console.log('Sample Data:', JSON.stringify(res.data, null, 2).slice(0, 500));
    }
  }
})();
