import axios from 'axios';

export interface StationRef {
  code: string;
  name: string;
  city?: string;
  state?: string;
}

// Initial curated major stations list
const INITIAL_STATIONS: StationRef[] = [
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'NDLS', name: 'New Delhi', city: 'New Delhi', state: 'Delhi' },
  { code: 'CSMT', name: 'Chhatrapati Shivaji Maharaj Terminus', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'BVI', name: 'Borivali', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'BDTS', name: 'Bandra Terminus', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'LTT', name: 'Lokmanya Tilak Terminus', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', state: 'West Bengal' },
  { code: 'SDAH', name: 'Sealdah', city: 'Kolkata', state: 'West Bengal' },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai', state: 'Tamil Nadu' },
  { code: 'MS', name: 'Chennai Egmore', city: 'Chennai', state: 'Tamil Nadu' },
  { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka' },
  { code: 'YPR', name: 'Yesvantpur Junction', city: 'Bengaluru', state: 'Karnataka' },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat' },
  { code: 'ST', name: 'Surat', city: 'Surat', state: 'Gujarat' },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara', state: 'Gujarat' },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar' },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', state: 'Maharashtra' },
  { code: 'HYB', name: 'Hyderabad Deccan', city: 'Hyderabad', state: 'Telangana' },
  { code: 'SC', name: 'Secunderabad Junction', city: 'Hyderabad', state: 'Telangana' },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan' },
  { code: 'AGC', name: 'Agra Cantt', city: 'Agra', state: 'Uttar Pradesh' },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh' },
  { code: 'LKO', name: 'Lucknow Charbagh', city: 'Lucknow', state: 'Uttar Pradesh' },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh' },
  { code: 'GKP', name: 'Gorakhpur Junction', city: 'Gorakhpur', state: 'Uttar Pradesh' },
  { code: 'KOTA', name: 'Kota Junction', city: 'Kota', state: 'Rajasthan' },
  { code: 'BPL', name: 'Bhopal Junction', city: 'Bhopal', state: 'Madhya Pradesh' },
  { code: 'RKMP', name: 'Rani Kamalapati', city: 'Bhopal', state: 'Madhya Pradesh' },
  { code: 'TVC', name: 'Thiruvananthapuram Central', city: 'Thiruvananthapuram', state: 'Kerala' },
  { code: 'ERS', name: 'Ernakulam Junction (South)', city: 'Kochi', state: 'Kerala' },
  { code: 'GHY', name: 'Guwahati', city: 'Guwahati', state: 'Assam' },
  { code: 'PURI', name: 'Puri', city: 'Puri', state: 'Odisha' },
  { code: 'BBS', name: 'Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha' },
  { code: 'VSKP', name: 'Visakhapatnam Junction', city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { code: 'CDG', name: 'Chandigarh Junction', city: 'Chandigarh', state: 'Chandigarh' },
  { code: 'ASR', name: 'Amritsar Junction', city: 'Amritsar', state: 'Punjab' },
  { code: 'JAT', name: 'Jammu Tawi', city: 'Jammu', state: 'Jammu & Kashmir' },
  { code: 'SVDK', name: 'Shri Mata Vaishno Devi Katra', city: 'Katra', state: 'Jammu & Kashmir' },
  { code: 'R', name: 'Raipur Junction', city: 'Raipur', state: 'Chhattisgarh' },
  { code: 'NGP', name: 'Nagpur Junction', city: 'Nagpur', state: 'Maharashtra' },
  { code: 'GWL', name: 'Gwalior Junction', city: 'Gwalior', state: 'Madhya Pradesh' },
  { code: 'MRA', name: 'Morena', city: 'Morena', state: 'Madhya Pradesh' },
  { code: 'DHO', name: 'Dhaulpur', city: 'Dhaulpur', state: 'Rajasthan' },
  { code: 'MTJ', name: 'Mathura Junction', city: 'Mathura', state: 'Uttar Pradesh' },
  { code: 'RTM', name: 'Ratlam Junction', city: 'Ratlam', state: 'Madhya Pradesh' }
];

let fullStationCache: StationRef[] | null = null;
let isFetchingLookup = false;

// Fetch full 10,586 station index from RailRadar API
async function loadFullStationIndex(): Promise<StationRef[]> {
  if (fullStationCache) return fullStationCache;
  if (isFetchingLookup) return INITIAL_STATIONS;

  try {
    isFetchingLookup = true;
    const apiKey = process.env.RAILRADAR_API_KEY || 'rg_5d18469ec3ce4a21b2061fb099af4d85';
    const res = await axios.get('https://api.railradar.in/v1/lookup/stations', {
      headers: { 'Authorization': `Bearer ${apiKey}` },
      timeout: 10000
    });

    if (res.data?.success && res.data?.data) {
      const entries = Object.entries(res.data.data) as [string, string][];
      fullStationCache = entries.map(([code, name]) => ({
        code: code.toUpperCase(),
        name: String(name).trim(),
        city: String(name).split(' ')[0]
      }));
      console.log(`🚆 Loaded ${fullStationCache.length} Indian Railway stations into memory.`);
      return fullStationCache;
    }
  } catch (err) {
    console.error('Failed to fetch full RailRadar station lookup:', (err as any).message);
  } finally {
    isFetchingLookup = false;
  }

  return INITIAL_STATIONS;
}

// Trigger initial background load
loadFullStationIndex().catch(() => {});

export function getStationList(): StationRef[] {
  return fullStationCache || INITIAL_STATIONS;
}

export function resolveStationCode(input: string): string {
  const query = input.trim().toLowerCase();
  if (!query) return input.trim().toUpperCase();

  const stations = getStationList();

  // 1. Exact code match
  const codeMatch = stations.find(s => s.code.toLowerCase() === query);
  if (codeMatch) return codeMatch.code;

  // 2. Exact or partial name match
  const nameMatch = stations.find(s => s.name.toLowerCase() === query || s.name.toLowerCase().includes(query));
  if (nameMatch) return nameMatch.code;

  // 3. Fallback uppercase
  return query.toUpperCase();
}

export function searchStations(query: string): StationRef[] {
  const q = query.trim().toLowerCase();
  const stations = getStationList();
  if (!q) return INITIAL_STATIONS.slice(0, 10);

  const exactCode: StationRef[] = [];
  const startCode: StationRef[] = [];
  const startName: StationRef[] = [];
  const containsName: StationRef[] = [];

  for (const s of stations) {
    const codeLow = s.code.toLowerCase();
    const nameLow = s.name.toLowerCase();

    if (codeLow === q) exactCode.push(s);
    else if (codeLow.startsWith(q)) startCode.push(s);
    else if (nameLow.startsWith(q)) startName.push(s);
    else if (nameLow.includes(q)) containsName.push(s);
  }

  return [...exactCode, ...startCode, ...startName, ...containsName].slice(0, 20);
}
