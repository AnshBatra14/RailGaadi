const https = require('https');

function testTrainsBetween(from, to, dateStr) {
  return new Promise((resolve) => {
    const path = dateStr ? `/v1/trains/between/${from}/${to}?date=${dateStr}` : `/v1/trains/between/${from}/${to}`;
    const req = https.get({
      hostname: 'api.railradar.in',
      path,
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, data: data }); }
      });
    });
  });
}

(async () => {
  console.log('Testing /v1/trains/between/MMCT/NDLS:');
  const res1 = await testTrainsBetween('MMCT', 'NDLS');
  console.log('MMCT -> NDLS status:', res1.status);
  console.log(JSON.stringify(res1.data, null, 2).slice(0, 1500));

  console.log('\nTesting /v1/trains/between/BVI/ST:');
  const res2 = await testTrainsBetween('BVI', 'ST');
  console.log('BVI -> ST status:', res2.status);
  console.log(JSON.stringify(res2.data, null, 2).slice(0, 1500));
})();
