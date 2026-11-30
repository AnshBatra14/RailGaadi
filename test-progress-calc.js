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
  const live = await fetchLive('12002');
  const d = live.data;
  const prevHalt = d.previousHalt;
  const nextHalt = d.nextHalt;
  const currLoc = d.currentLocation;
  const totalDist = d.train.distance;

  const prevDist = prevHalt?.distance || 0;
  const nextDist = nextHalt?.distance || totalDist;
  const segProg = currLoc?.segmentProgress || 0;

  const realDistanceTravelled = prevDist + (nextDist - prevDist) * segProg;
  const pct = Math.round((realDistanceTravelled / totalDist) * 100);

  console.log('Train #12002 Real-Time Calculation:');
  console.log('Prev Halt:', prevHalt.stationName, `(${prevDist} km)`);
  console.log('Next Halt:', nextHalt.stationName, `(${nextDist} km)`);
  console.log('Segment Progress:', (segProg * 100).toFixed(1) + '%');
  console.log('Old distanceTravelled (wrong):', prevDist, 'km (1 station back!)');
  console.log('NEW distanceTravelled (correct):', realDistanceTravelled.toFixed(1), 'km');
  console.log('NEW Progress percentage:', pct + '%');
})();
