import { Train, Station, NearbyPOI } from '../types/index.js';

export const POPULAR_TRAINS: Train[] = [
  {
    id: "12951",
    number: "12951",
    name: "Mumbai Rajdhani Express",
    origin: "Mumbai Central (MMCT)",
    destination: "New Delhi (NDLS)",
    totalDistanceKm: 1384,
    totalDurationMinutes: 940,
    route: [
      { id: "MMCT", code: "MMCT", name: "Mumbai Central", latitude: 18.9696, longitude: 72.8193, distanceFromOriginKm: 0, scheduledArrival: "16:00", scheduledDeparture: "16:00" },
      { id: "BVI", code: "BVI", name: "Borivali", latitude: 19.2292, longitude: 72.8569, distanceFromOriginKm: 30, scheduledArrival: "16:33", scheduledDeparture: "16:35" },
      { id: "ST", code: "ST", name: "Surat", latitude: 21.2049, longitude: 72.8406, distanceFromOriginKm: 263, scheduledArrival: "19:42", scheduledDeparture: "19:47" },
      { id: "BRC", code: "BRC", name: "Vadodara Junction", latitude: 22.3107, longitude: 73.1811, distanceFromOriginKm: 393, scheduledArrival: "21:16", scheduledDeparture: "21:26" },
      { id: "RTM", code: "RTM", name: "Ratlam Junction", latitude: 23.3344, longitude: 75.0371, distanceFromOriginKm: 653, scheduledArrival: "00:55", scheduledDeparture: "01:00" },
      { id: "KOTA", code: "KOTA", name: "Kota Junction", latitude: 25.2138, longitude: 75.8648, distanceFromOriginKm: 920, scheduledArrival: "03:50", scheduledDeparture: "04:00" },
      { id: "MTJ", code: "MTJ", name: "Mathura Junction", latitude: 27.4924, longitude: 77.6737, distanceFromOriginKm: 1244, scheduledArrival: "06:40", scheduledDeparture: "06:42" },
      { id: "NDLS", code: "NDLS", name: "New Delhi", latitude: 28.6430, longitude: 77.2194, distanceFromOriginKm: 1384, scheduledArrival: "08:32", scheduledDeparture: "08:32" }
    ]
  },
  {
    id: "12002",
    number: "12002",
    name: "New Delhi - Rani Kamlapati Shatabdi Express",
    origin: "New Delhi (NDLS)",
    destination: "Rani Kamlapati (RKMP)",
    totalDistanceKm: 703,
    totalDurationMinutes: 515,
    route: [
      { id: "NDLS", code: "NDLS", name: "New Delhi", latitude: 28.6430, longitude: 77.2194, distanceFromOriginKm: 0, scheduledArrival: "06:00", scheduledDeparture: "06:00" },
      { id: "MTJ", code: "MTJ", name: "Mathura Junction", latitude: 27.4924, longitude: 77.6737, distanceFromOriginKm: 141, scheduledArrival: "07:19", scheduledDeparture: "07:20" },
      { id: "AGC", code: "AGC", name: "Agra Cantt", latitude: 27.1594, longitude: 77.9944, distanceFromOriginKm: 195, scheduledArrival: "07:50", scheduledDeparture: "07:55" },
      { id: "GWL", code: "GWL", name: "Gwalior Junction", latitude: 26.2183, longitude: 78.1828, distanceFromOriginKm: 313, scheduledArrival: "09:23", scheduledDeparture: "09:28" },
      { id: "VGLJ", code: "VGLJ", name: "VGL Jhansi Junction", latitude: 25.4484, longitude: 78.5685, distanceFromOriginKm: 410, scheduledArrival: "10:45", scheduledDeparture: "10:50" },
      { id: "LAL", code: "LAL", name: "Lalitpur Junction", latitude: 24.6908, longitude: 78.4116, distanceFromOriginKm: 500, scheduledArrival: "11:42", scheduledDeparture: "11:43" },
      { id: "BPL", code: "BPL", name: "Bhopal Junction", latitude: 23.2599, longitude: 77.4126, distanceFromOriginKm: 701, scheduledArrival: "14:10", scheduledDeparture: "14:15" },
      { id: "RKMP", code: "RKMP", name: "Rani Kamlapati", latitude: 23.2057, longitude: 77.4372, distanceFromOriginKm: 707, scheduledArrival: "14:35", scheduledDeparture: "14:35" }
    ]
  },
  {
    id: "12301",
    number: "12301",
    name: "Howrah Rajdhani Express",
    origin: "Howrah Junction (HWH)",
    destination: "New Delhi (NDLS)",
    totalDistanceKm: 1451,
    totalDurationMinutes: 1025,
    route: [
      { id: "HWH", code: "HWH", name: "Howrah Junction", latitude: 22.5851, longitude: 88.3444, distanceFromOriginKm: 0, scheduledArrival: "16:50", scheduledDeparture: "16:50" },
      { id: "ASN", code: "ASN", name: "Asansol Junction", latitude: 23.6889, longitude: 86.9661, distanceFromOriginKm: 200, scheduledArrival: "18:57", scheduledDeparture: "19:00" },
      { id: "DHN", code: "DHN", name: "Dhanbad Junction", latitude: 23.7957, longitude: 86.4304, distanceFromOriginKm: 259, scheduledArrival: "19:55", scheduledDeparture: "20:00" },
      { id: "GAYA", code: "GAYA", name: "Gaya Junction", latitude: 24.7964, longitude: 85.0078, distanceFromOriginKm: 459, scheduledArrival: "22:34", scheduledDeparture: "22:37" },
      { id: "DDU", code: "DDU", name: "Pt. DD Upadhyaya Junction", latitude: 25.2818, longitude: 83.1186, distanceFromOriginKm: 664, scheduledArrival: "00:45", scheduledDeparture: "00:55" },
      { id: "PRYJ", code: "PRYJ", name: "Prayagraj Junction", latitude: 25.4419, longitude: 81.8250, distanceFromOriginKm: 817, scheduledArrival: "02:43", scheduledDeparture: "02:45" },
      { id: "CNB", code: "CNB", name: "Kanpur Central", latitude: 26.4547, longitude: 80.3507, distanceFromOriginKm: 1011, scheduledArrival: "04:50", scheduledDeparture: "04:55" },
      { id: "NDLS", code: "NDLS", name: "New Delhi", latitude: 28.6430, longitude: 77.2194, distanceFromOriginKm: 1451, scheduledArrival: "10:05", scheduledDeparture: "10:05" }
    ]
  },
  {
    id: "12626",
    number: "12626",
    name: "Kerala Express",
    origin: "New Delhi (NDLS)",
    destination: "Thiruvananthapuram Central (TVC)",
    totalDistanceKm: 3036,
    totalDurationMinutes: 3000,
    route: [
      { id: "NDLS", code: "NDLS", name: "New Delhi", latitude: 28.6430, longitude: 77.2194, distanceFromOriginKm: 0, scheduledArrival: "20:10", scheduledDeparture: "20:10" },
      { id: "MTJ", code: "MTJ", name: "Mathura Junction", latitude: 27.4924, longitude: 77.6737, distanceFromOriginKm: 141, scheduledArrival: "21:38", scheduledDeparture: "21:40" },
      { id: "AGC", code: "AGC", name: "Agra Cantt", latitude: 27.1594, longitude: 77.9944, distanceFromOriginKm: 195, scheduledArrival: "22:20", scheduledDeparture: "22:25" },
      { id: "GWL", code: "GWL", name: "Gwalior Junction", latitude: 26.2183, longitude: 78.1828, distanceFromOriginKm: 313, scheduledArrival: "23:43", scheduledDeparture: "23:45" },
      { id: "VGLJ", code: "VGLJ", name: "VGL Jhansi Junction", latitude: 25.4484, longitude: 78.5685, distanceFromOriginKm: 410, scheduledArrival: "01:30", scheduledDeparture: "01:38" },
      { id: "BPL", code: "BPL", name: "Bhopal Junction", latitude: 23.2599, longitude: 77.4126, distanceFromOriginKm: 701, scheduledArrival: "05:30", scheduledDeparture: "05:35" },
      { id: "NGP", code: "NGP", name: "Nagpur Junction", latitude: 21.1524, longitude: 79.0888, distanceFromOriginKm: 1090, scheduledArrival: "11:45", scheduledDeparture: "11:50" },
      { id: "BPQ", code: "BPQ", name: "Balharshah Junction", latitude: 19.8519, longitude: 79.3524, distanceFromOriginKm: 1299, scheduledArrival: "15:15", scheduledDeparture: "15:20" },
      { id: "BZA", code: "BZA", name: "Vijayawada Junction", latitude: 16.5193, longitude: 80.6305, distanceFromOriginKm: 1749, scheduledArrival: "21:30", scheduledDeparture: "21:40" },
      { id: "MAS", code: "MAS", name: "Chennai Central", latitude: 13.0827, longitude: 80.2707, distanceFromOriginKm: 2180, scheduledArrival: "04:30", scheduledDeparture: "04:55" },
      { id: "CBE", code: "CBE", name: "Coimbatore Junction", latitude: 11.0018, longitude: 76.9628, distanceFromOriginKm: 2675, scheduledArrival: "12:12", scheduledDeparture: "12:15" },
      { id: "ERS", code: "ERS", name: "Ernakulam Junction", latitude: 9.9675, longitude: 76.2996, distanceFromOriginKm: 2883, scheduledArrival: "16:45", scheduledDeparture: "16:50" },
      { id: "TVC", code: "TVC", name: "Thiruvananthapuram Central", latitude: 8.4875, longitude: 76.9525, distanceFromOriginKm: 3036, scheduledArrival: "20:40", scheduledDeparture: "20:40" }
    ]
  }
];

export const MOCK_NEARBY_POIS: Record<string, NearbyPOI[]> = {
  "12951": [
    { id: "poi_1", name: "Narmada River Bridge", type: "bridge", distanceKm: 12.4, latitude: 21.7051, longitude: 72.9959, description: "Iconic railway bridge spanning the sacred Narmada river near Bharuch." },
    { id: "poi_2", name: "Vindhyachal Mountain Range", type: "mountain", distanceKm: 22.8, latitude: 23.0500, longitude: 74.2000, description: "Ancient range of hill ridges separating northern and southern India." },
    { id: "poi_3", name: "Daras Pass Ghat Section", type: "ghat", distanceKm: 18.2, latitude: 24.8000, longitude: 75.9000, description: "Scenic mountainous railway pass cutting through Kota valley." },
    { id: "poi_4", name: "Chambal River Valley", type: "river", distanceKm: 8.5, latitude: 25.1800, longitude: 75.8300, description: "Deep ravines and pristine river habitat home to gharials." }
  ]
};
