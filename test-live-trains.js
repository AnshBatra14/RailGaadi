const https = require('https');

function fetchLive(number) {
  return new Promise((resolve) => {
    const req = https.get({
      hostname: 'api.railradar.in',
      path: `/v1/trains/${number}/live`,
      headers: { 'Authorization': 'Bearer rg_5d18469ec3ce4a21b2061fb099af4d85' }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    });
  });
}

(async () => {
  for (const num of ['12002', '12301', '12626', '22691']) {
    const live = await fetchLive(num);
    if (!live.success) { console.log(num, 'error:', live.error); continue; }
    const d = live.data;
    console.log(`\n================ TRAIN #${num}: ${d.trainName} ================`);
    console.log('Overall Status:', d.status, '| Delay:', d.delayMinutes, 'mins');
    console.log('Current Location:', JSON.stringify(d.currentLocation));
    console.log('Prev Halt:', JSON.stringify(d.previousHalt));
    console.log('Next Halt:', JSON.stringify(d.nextHalt));
    
    // Find stations around current location in route
    const currentSeq = d.currentLocation?.sequence || 1;
    const nearby = d.route.filter(s => Math.abs(s.sequence - currentSeq) <= 3);
    console.log('Stations near current sequence:');
    nearby.forEach(s => {
      console.log(`  [seq ${s.sequence}] ${s.stationCode} (${s.stationName || 'non-halt'}) - status: "${s.status}", halt: ${s.isHalt}, dist: ${s.distance}km`);
    });
  }
})();
