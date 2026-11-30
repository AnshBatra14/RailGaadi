const https = require('https');

function testDateQuery(number, dateStr) {
  return new Promise((resolve) => {
    const req = https.get({
      hostname: 'api.railradar.in',
      path: `/v1/trains/${number}/live?date=${dateStr}`,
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
  console.log('Testing date parameter on RailRadar API:');
  const d1 = await testDateQuery('12951', '2026-08-12');
  console.log('2026-08-12 status:', d1.success, d1.data?.startDate, d1.data?.status);
  
  const d2 = await testDateQuery('12951', '2026-08-11');
  console.log('2026-08-11 status:', d2.success, d2.data?.startDate, d2.data?.status);
})();
