const https = require('https');

function getLiveStatus(trainNumber) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'api.railradar.in',
      path: `/v1/trains/${trainNumber}/live`,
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
  const trainNumbers = ['12951', '12002', '12301', '12626', '12952'];
  for (const num of trainNumbers) {
    const res = await getLiveStatus(num);
    if (res.success && res.data) {
      const d = res.data;
      console.log(`\n================ Train #${num} ================`);
      console.log('Train Status:', d.status);
      console.log('Current Location:', d.currentLocation);
      console.log('Previous Halt:', d.previousHalt);
      console.log('Next Halt:', d.nextHalt);

      // Print first 5 route stops with distance
      if (Array.isArray(d.route)) {
        console.log('Route Stations (sample):');
        d.route.filter(r => r.isHalt).slice(0, 6).forEach(r => {
          console.log(`  - [${r.stationCode}] ${r.stationName} | Dist: ${r.distance} km`);
        });
      }
    }
  }
})();
