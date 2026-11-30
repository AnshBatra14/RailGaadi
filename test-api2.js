const https = require('https');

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
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, body: data.slice(0, 500) }); }
      });
    });
    req.on('error', err => resolve({ error: err.message }));
    req.setTimeout(8000, () => { req.destroy(); resolve({ error: 'timeout' }); });
  });
}

(async () => {
  // Test live status full structure
  const live = await fetchEndpoint('/v1/trains/12951/live');
  const route = live.body.data.route.slice(0, 5);
  console.log('LIVE ROUTE HALT STRUCTURE SAMPLE:');
  console.log(JSON.stringify(route, null, 2));
  
  console.log('\nCURRENT LOCATION:');
  console.log(JSON.stringify(live.body.data.currentLocation, null, 2));
  
  console.log('\nNEXT/PREV HALT:');
  console.log(JSON.stringify({ prev: live.body.data.previousHalt, next: live.body.data.nextHalt }, null, 2));

  // Test search endpoint
  const search = await fetchEndpoint('/v1/lookup/trains?q=12951');
  console.log('\nSEARCH RESULT for 12951:');
  console.log(JSON.stringify(search.body, null, 2).slice(0, 300));
})();
