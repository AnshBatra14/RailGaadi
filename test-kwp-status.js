const https = require('https');

function getLive(number) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'api.railradar.in',
      path: `/v1/trains/${number}/live`,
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
  const data = await getLive('12951');
  if (data.success && data.data) {
    const d = data.data;
    console.log('Train Live Status:');
    console.log('Status:', d.status);
    console.log('Current Location:', d.currentLocation);
    console.log('Previous Halt:', d.previousHalt);
    console.log('Next Halt:', d.nextHalt);
  }
})();
