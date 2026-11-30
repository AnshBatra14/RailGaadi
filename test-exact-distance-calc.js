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

function calculateExactDistances(live) {
  const train = live.train;
  const totalDistance = train.distance || 1000;
  const prevHalt = live.previousHalt;
  const nextHalt = live.nextHalt;
  const currLoc = live.currentLocation;

  // 1. Search full route for current location distance
  const fullRoute = live.route || [];
  const matchedCurrLoc = fullRoute.find(r => r.stationCode === currLoc?.stationCode);

  const prevDist = prevHalt?.distance || 0;
  const nextDist = nextHalt?.distance || totalDistance;
  const segProg = currLoc?.segmentProgress || 0;

  let distanceTravelled = prevDist;

  if (matchedCurrLoc && matchedCurrLoc.distance > 0) {
    distanceTravelled = matchedCurrLoc.distance;
  } else if (nextDist > prevDist && segProg > 0) {
    distanceTravelled = prevDist + (nextDist - prevDist) * segProg;
  }

  distanceTravelled = Number(distanceTravelled.toFixed(1));

  const prevHaltName = prevHalt?.stationName || 'Origin';
  const nextHaltName = nextHalt?.stationName || 'Destination';
  const totalBetween = nextDist - prevDist;
  const distTravelledFromPrev = Number((distanceTravelled - prevDist).toFixed(1));
  const distRemainingToNext = Number((nextDist - distanceTravelled).toFixed(1));

  return {
    trainNumber: train.number,
    prevHaltName,
    prevDist,
    nextHaltName,
    nextDist,
    totalBetween,
    distanceTravelled,
    distTravelledFromPrev,
    distRemainingToNext,
    segmentPercent: totalBetween > 0 ? Math.round((distTravelledFromPrev / totalBetween) * 100) : 0
  };
}

(async () => {
  for (const num of ['12951', '12002', '12301', '12626']) {
    const res = await getLiveStatus(num);
    if (res.success && res.data) {
      const calc = calculateExactDistances(res.data);
      console.log(`\n🚆 Train #${calc.trainNumber}:`);
      console.log(`  Prev Halt: ${calc.prevHaltName} (${calc.prevDist} km)`);
      console.log(`  Next Halt: ${calc.nextHaltName} (${calc.nextDist} km)`);
      console.log(`  Total Distance Between Stations: ${calc.totalBetween} km`);
      console.log(`  Train Current Distance Travelled: ${calc.distanceTravelled} km`);
      console.log(`  KM Traveled from ${calc.prevHaltName}: ${calc.distTravelledFromPrev} km`);
      console.log(`  🔥 EXACT KM REMAINING TO ${calc.nextHaltName}: ${calc.distRemainingToNext} km (${calc.segmentPercent}% of segment)`);
    }
  }
})();
