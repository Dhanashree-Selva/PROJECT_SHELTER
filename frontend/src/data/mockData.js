// Realistic Disaster Prediction & Logistics Dataset for PROJECT SHELTER
// Context: Cyclone & Flood Impact Projection - Coastal Delta Sector 4

export const DISASTER_EVENT = {
  name: "Cyclone & Flash Flood 'VARDAN'",
  category: "Category 4 Severe Cyclonic Storm",
  status: "PRE-IMPACT STAGING (T-11h)",
  alertLevel: "CRITICAL ALERT - CODE ORANGE",
  landfallETA: "11 Hours 30 Mins",
  windSpeed: "165 km/h gusts to 190 km/h",
  rainfallPredicted: "320mm / 24hrs",
  surgeHeight: "3.8m above astronomical tide",
  monitoringStatus: "ACTIVE LIVE SATELLITE & SENSOR RADAR",
  lastSensorSync: "Just now (Telemetry synced via INSAT-3DR)",
  activeZones: 12,
  evacuationProgress: 64.2
};

export const OVERVIEW_METRICS = {
  affectedPopulation: {
    total: 148250,
    unit: "civilians",
    change: "+12.4% projected",
    trend: "up",
    subtext: "76,400 in red flood-inundation zone",
    highRiskPct: 51.5,
    evacuated: 95180
  },
  waterRequired: {
    total: 444750,
    unit: "Liters / day",
    change: "3L per capita daily quota",
    trend: "critical",
    fulfilled: 312000,
    fulfilledPct: 70.1,
    deficit: 132750
  },
  foodRequired: {
    total: 88950,
    unit: "MRE Ration Packs",
    change: "72-hour survival packs",
    trend: "warning",
    fulfilled: 64800,
    fulfilledPct: 72.8,
    deficit: 24150
  },
  medicinesRequired: {
    total: 14820,
    unit: "Emergency Trauma Kits",
    change: "Trauma, anti-venom, cholera kits",
    trend: "normal",
    fulfilled: 12300,
    fulfilledPct: 83.0,
    deficit: 2520
  },
  otherSupplies: {
    total: 4850,
    unit: "Shelter & Power Units",
    change: "Tarps, tents, gensets & water filters",
    trend: "normal",
    fulfilled: 3680,
    fulfilledPct: 75.9,
    deficit: 1170
  }
};

export const AFFECTED_AREAS = [
  {
    id: "SEC-01",
    name: "Coastal Haven Delta",
    zone: "North Coastline",
    severity: "Critical",
    population: 34200,
    evacuationStatus: "72% Evacuated",
    floodRiskProbability: 94,
    predictedDemand: {
      water: 102600,
      food: 20500,
      meds: 3420
    },
    assignedReliefCenter: "Delta Apex Relief Hub (Hub-1)",
    centerDistance: "8.4 km",
    etaSupplies: "45 mins",
    roadStatus: "NH-16 Delta Overpass Flooded - Use Canal Bypass",
    priorityRank: 1,
    contactOfficer: "Maj. S. Banerjee (NDRF)",
    specialNeeds: "420 elderly, 110 pregnant women in low wards"
  },
  {
    id: "SEC-02",
    name: "Riverside Mangrove Basin",
    zone: "Tidal River Reach",
    severity: "Critical",
    population: 28400,
    evacuationStatus: "58% Evacuated",
    floodRiskProbability: 89,
    predictedDemand: {
      water: 85200,
      food: 17000,
      meds: 2840
    },
    assignedReliefCenter: "Mangrove Community Dome",
    centerDistance: "14.2 km",
    etaSupplies: "1 hr 15 mins",
    roadStatus: "Culvert B-12 submerged - Boat Convoy Required",
    priorityRank: 2,
    contactOfficer: "Insp. R. Verma (Coast Guard)",
    specialNeeds: "High isolation risk, power grid tripped"
  },
  {
    id: "SEC-03",
    name: "Eastern Fishery Lagoon",
    zone: "South-East Embankment",
    severity: "High",
    population: 22100,
    evacuationStatus: "81% Evacuated",
    floodRiskProbability: 76,
    predictedDemand: {
      water: 66300,
      food: 13200,
      meds: 2210
    },
    assignedReliefCenter: "Lagoon Port Technical College",
    centerDistance: "6.1 km",
    etaSupplies: "30 mins",
    roadStatus: "Expressway clear with minor waterlogging",
    priorityRank: 3,
    contactOfficer: "Capt. A. Nair (Navy Marine)",
    specialNeeds: "Boats docked, fishers shelter secured"
  },
  {
    id: "SEC-04",
    name: "Suburban Industrial Belt",
    zone: "Mid-Inland Plateau",
    severity: "High",
    population: 38900,
    evacuationStatus: "65% Evacuated",
    floodRiskProbability: 68,
    predictedDemand: {
      water: 116700,
      food: 23300,
      meds: 3890
    },
    assignedReliefCenter: "District Sports Arena Dome",
    centerDistance: "3.5 km",
    etaSupplies: "20 mins",
    roadStatus: "All 4 arterial lanes open and dry",
    priorityRank: 4,
    contactOfficer: "Dr. K. Swaminathan (Civic Admin)",
    specialNeeds: "Chemical plant safety shut-down verified"
  },
  {
    id: "SEC-05",
    name: "Highland Tea Slopes & Foothills",
    zone: "Western Ridge",
    severity: "Moderate",
    population: 14650,
    evacuationStatus: "88% Evacuated",
    floodRiskProbability: 42,
    predictedDemand: {
      water: 43950,
      food: 8800,
      meds: 1460
    },
    assignedReliefCenter: "Highland Seminary Base",
    centerDistance: "18.0 km",
    etaSupplies: "1 hr 40 mins",
    roadStatus: "Watch for minor landslide gravel; cleared",
    priorityRank: 5,
    contactOfficer: "Lt. Col. P. Rawat (Border Security)",
    specialNeeds: "Drinking water springs protected from runoff"
  },
  {
    id: "SEC-06",
    name: "Central Railway Junction Ward",
    zone: "Urban Core",
    severity: "Moderate",
    population: 10000,
    evacuationStatus: "92% Evacuated",
    floodRiskProbability: 35,
    predictedDemand: {
      water: 30000,
      food: 6150,
      meds: 1000
    },
    assignedReliefCenter: "Central Rail Multi-Story Shelter",
    centerDistance: "1.2 km",
    etaSupplies: "10 mins",
    roadStatus: "Fully operational, emergency trains staged",
    priorityRank: 6,
    contactOfficer: "K. Deshmukh (Disaster Management)",
    specialNeeds: "Transit hub functioning for outbound trains"
  }
];

export const RELIEF_CENTERS = [
  {
    id: "RC-01",
    name: "Delta Apex Relief Hub (Hub-1)",
    type: "Mega Cyclone Shelter",
    location: "Coastal Haven North",
    capacity: 12000,
    currentOccupants: 9840,
    occupancyPct: 82,
    medicalStaff: 28,
    gensetFuelHours: 72,
    stockStatus: "Good",
    waterStorageLiters: 90000,
    lat: 19.812,
    lng: 85.831
  },
  {
    id: "RC-02",
    name: "District Sports Arena Dome",
    type: "Multi-Purpose Indoor Stadium",
    location: "Mid-Inland Plateau",
    capacity: 25000,
    currentOccupants: 18450,
    occupancyPct: 73.8,
    medicalStaff: 45,
    gensetFuelHours: 120,
    stockStatus: "Adequate",
    waterStorageLiters: 180000,
    lat: 19.875,
    lng: 85.742
  },
  {
    id: "RC-03",
    name: "Lagoon Port Technical College",
    type: "Reinforced Educational Facility",
    location: "Eastern Lagoon Shore",
    capacity: 8500,
    currentOccupants: 7600,
    occupancyPct: 89.4,
    medicalStaff: 18,
    gensetFuelHours: 48,
    stockStatus: "Refill Requested",
    waterStorageLiters: 52000,
    lat: 19.789,
    lng: 85.882
  },
  {
    id: "RC-04",
    name: "Highland Seminary Base",
    type: "Elevated Hilltop Sanctuary",
    location: "Western Foothills",
    capacity: 6000,
    currentOccupants: 4100,
    occupancyPct: 68.3,
    medicalStaff: 12,
    gensetFuelHours: 96,
    stockStatus: "Good",
    waterStorageLiters: 45000,
    lat: 19.923,
    lng: 85.612
  },
  {
    id: "RC-05",
    name: "Mangrove Community Dome",
    type: "Stilted Marine Safe Shelter",
    location: "Mangrove Reach Sector",
    capacity: 5000,
    currentOccupants: 4890,
    occupancyPct: 97.8,
    medicalStaff: 14,
    gensetFuelHours: 36,
    stockStatus: "Critical Restock Needed",
    waterStorageLiters: 22000,
    lat: 19.754,
    lng: 85.811
  }
];

export const RESOURCE_DISTRIBUTION_SUMMARY = [
  { category: "Water (kL)", target: 445, dispatched: 350, delivered: 285, gap: 95 },
  { category: "Food Rations (k Units)", target: 89, dispatched: 71, delivered: 58, gap: 18 },
  { category: "Medical Kits (x100)", target: 148, dispatched: 125, delivered: 110, gap: 23 },
  { category: "Shelter Kits (x100)", target: 48, dispatched: 39, delivered: 32, gap: 9 },
  { category: "Power Gensets (Units)", target: 120, dispatched: 95, delivered: 84, gap: 25 },
  { category: "Sanitation Packs (k)", target: 75, dispatched: 55, delivered: 48, gap: 20 }
];

export const TIMELINE_PREDICTION_CHART = [
  { time: "T-18h", predictedDisplaced: 45000, actualEvacuated: 38000, foodDeficit: 8000, waterDeficit: 32000 },
  { time: "T-14h", predictedDisplaced: 78000, actualEvacuated: 62000, foodDeficit: 14000, waterDeficit: 55000 },
  { time: "T-10h (Now)", predictedDisplaced: 122000, actualEvacuated: 95180, foodDeficit: 24150, waterDeficit: 132750 },
  { time: "T-6h (Sim)", predictedDisplaced: 148000, actualEvacuated: 128000, foodDeficit: 18000, waterDeficit: 75000 },
  { time: "Landfall T-0", predictedDisplaced: 165000, actualEvacuated: 152000, foodDeficit: 11000, waterDeficit: 40000 },
  { time: "T+6h Surge", predictedDisplaced: 154000, actualEvacuated: 150000, foodDeficit: 5000, waterDeficit: 18000 },
  { time: "T+12h Recede", predictedDisplaced: 138000, actualEvacuated: 138000, foodDeficit: 1500, waterDeficit: 5000 }
];

export const RESOURCE_CATEGORY_PIE = [
  { name: "Drinking Water", value: 44, color: "#00D2FF" },
  { name: "Emergency Food Packs", value: 28, color: "#FF6B00" },
  { name: "Medical & Trauma", value: 16, color: "#10B981" },
  { name: "Tents & Tarpaulins", value: 8, color: "#818CF8" },
  { name: "Power & Comm Kits", value: 4, color: "#F59E0B" }
];

export const DELIVERY_STATUS_CONVOYS = [
  {
    id: "CNV-801",
    callsign: "Amphibious Convoy Garuda-1",
    type: "Heavy All-Terrain 8x8 Convoys (6 Trucks)",
    origin: "State Central Strategic Reserve Hub",
    destination: "Delta Apex Relief Hub (Hub-1)",
    cargo: "45,000L Water, 6,000 MREs, 400 Trauma Kits",
    status: "In Transit",
    progress: 74,
    speedKmH: "42 km/h",
    eta: "38 minutes",
    routeCondition: "Diverted via East Ridge Bypass (NH-16 bridge inundated)",
    driverLead: "Capt. K. Soren",
    urgency: "Critical"
  },
  {
    id: "CNV-802",
    callsign: "Sky-Drop Drone Squadron Delta",
    type: "Heavy-Lift Autonomous Drones (8 Units)",
    origin: "Naval Forward Airbase",
    destination: "Riverside Mangrove Basin Island Clusters",
    cargo: "Specialist Pediatric Meds, Anti-Venom, Sat-Radios",
    status: "In Flight",
    progress: 88,
    speedKmH: "95 km/h",
    eta: "14 minutes",
    routeCondition: "Flight Corridor Clear, Wind Gusts 54 km/h (Within Spec)",
    driverLead: "Flight Lt. Ananya Sen",
    urgency: "Critical"
  },
  {
    id: "CNV-803",
    callsign: "Riverine Fast Flotilla B-3",
    type: "Catamaran Rescue Barges (3 Vessels)",
    origin: "Lagoon Port Technical Depot",
    destination: "Eastern Fishery Lowland Camps",
    cargo: "22,000L Water, 4,500 Rations, 2x 25kVA Generators",
    status: "Docking Staged",
    progress: 95,
    speedKmH: "18 knots",
    eta: "8 minutes",
    routeCondition: "Tidal swell rising, docking escorted by Port Tugs",
    driverLead: "Chief Petty Officer M. Gonsalves",
    urgency: "High"
  },
  {
    id: "CNV-804",
    callsign: "Ground Logistics Taskforce Beta",
    type: "Standard Freight Fleet (12 Trucks)",
    origin: "Regional Warehouse South",
    destination: "District Sports Arena Dome",
    cargo: "15,000 Blankets, 1,200 Family Tents, 8,000 Rations",
    status: "Delivered",
    progress: 100,
    speedKmH: "Stationary",
    eta: "Completed 22m ago",
    routeCondition: "Unloaded at Gate 4, distribution underway",
    driverLead: "Transport Sup. J. Pillai",
    urgency: "Moderate"
  },
  {
    id: "CNV-805",
    callsign: "Rapid Medical Air-Cav 4",
    type: "Mi-17 Heavy Transport Helicopter",
    origin: "Air Force Station Kalaikunda",
    destination: "Mangrove Community Dome Heli-Pad",
    cargo: "ICU Field Beds, Blood Plasma, Emergency Surgical Suites",
    status: "Rerouting",
    progress: 45,
    speedKmH: "210 km/h",
    eta: "28 minutes",
    routeCondition: "Holding pattern due to squall line 4nm south-west",
    driverLead: "Wing Commander V. Joshi",
    urgency: "Critical"
  }
];

export const PRIORITY_LOCATIONS = [
  {
    rank: 1,
    id: "PRI-1",
    location: "Coastal Haven Delta (Sector 1-A)",
    urgencyScore: 98,
    riskFactor: "Storm Surge Inundation Predicted in 6.5 Hours",
    bottleneck: "Main road submerged at culvert 4; drinking water wells salinated",
    immediateDemand: "32,000L water + 8 rescue boats needed within 90 min",
    aiConfidence: "96.4%",
    actionLabel: "Prioritize Water Purification Drop",
    status: "Active Response"
  },
  {
    rank: 2,
    id: "PRI-2",
    location: "Riverside Mangrove Basin (Sector 2-B)",
    urgencyScore: 92,
    riskFactor: "Islanding Risk - Tidal river backflow closing land bridges",
    bottleneck: "Power blackout in ward 4; 420 elderly require evacuation",
    immediateDemand: "Emergency diesel gensets, satellite communication transceivers",
    aiConfidence: "93.8%",
    actionLabel: "Dispatch Drone Med-Pack & Boats",
    status: "In Progress"
  },
  {
    rank: 3,
    id: "PRI-3",
    location: "Eastern Fishery Lagoon Embankment",
    urgencyScore: 84,
    riskFactor: "Earthen dyke breach risk at High Tide (02:30 AM)",
    bottleneck: "Sandbag reinforcement needed along 650m seawall strip",
    immediateDemand: "40,000 polymer geotextile sandbags, 4 earth-movers",
    aiConfidence: "89.2%",
    actionLabel: "Reinforce Seawall Section",
    status: "Warning Issued"
  },
  {
    rank: 4,
    id: "PRI-4",
    location: "Suburban Industrial Belt Depot",
    urgencyScore: 71,
    riskFactor: "Industrial chemical containment zone adjacent to drainage basin",
    bottleneck: "Drainage runoff sluice gates require manual override",
    immediateDemand: "Hazmat safety teams, secondary pump stations activation",
    aiConfidence: "91.5%",
    actionLabel: "Activate Secondary Pumps",
    status: "Monitored"
  }
];

export const SUPPLY_INVENTORY_HUBS = [
  {
    hubName: "Central Strategic Reserve Depot (Bhubaneswar)",
    capacityLvl: "88% Stocked",
    status: "Optimal",
    items: [
      { name: "Bottled Purified Water (5L)", onHand: "420,000 L", minSafety: "250,000 L", status: "Healthy", pct: 90 },
      { name: "Emergency MRE Ration Packs", onHand: "125,000 units", minSafety: "80,000 units", status: "Healthy", pct: 85 },
      { name: "Disaster Medical Trauma Kits", onHand: "18,400 kits", minSafety: "10,000 kits", status: "Healthy", pct: 92 },
      { name: "Water Purification Tablets", onHand: "1,800,000 tabs", minSafety: "1,000,000 tabs", status: "Optimal", pct: 95 },
      { name: "Inflatable 10-Person Rafts", onHand: "142 boats", minSafety: "100 boats", status: "Adequate", pct: 75 }
    ]
  },
  {
    hubName: "Coastal Forward Logistics Base (Puri Sector)",
    capacityLvl: "62% Stocked",
    status: "Restock Underway",
    items: [
      { name: "Bottled Purified Water (5L)", onHand: "68,000 L", minSafety: "100,000 L", status: "Low Stock", pct: 45 },
      { name: "Emergency MRE Ration Packs", onHand: "24,000 units", minSafety: "35,000 units", status: "Low Stock", pct: 48 },
      { name: "Disaster Medical Trauma Kits", onHand: "3,200 kits", minSafety: "4,000 kits", status: "Adequate", pct: 64 },
      { name: "Emergency Generators (15-50 kVA)", onHand: "22 units", minSafety: "30 units", status: "Critical", pct: 36 },
      { name: "Heavy Duty Tarpaulins (20x20ft)", onHand: "8,500 sheets", minSafety: "6,000 sheets", status: "Healthy", pct: 82 }
    ]
  },
  {
    hubName: "Naval Maritime & Airhead Base (Chilika Air-Wing)",
    capacityLvl: "94% Stocked",
    status: "Optimal",
    items: [
      { name: "Helicopter Air-Drop Rations", onHand: "35,000 packs", minSafety: "15,000 packs", status: "Optimal", pct: 94 },
      { name: "Marine VHF Transceivers", onHand: "340 units", minSafety: "200 units", status: "Healthy", pct: 88 },
      { name: "High-Calorie Pediatric Paste", onHand: "12,000 boxes", minSafety: "8,000 boxes", status: "Healthy", pct: 80 },
      { name: "Satellite Distress Beacons", onHand: "180 units", minSafety: "100 units", status: "Optimal", pct: 90 },
      { name: "Water Filtration Mobile Units", onHand: "14 trailers", minSafety: "10 trailers", status: "Adequate", pct: 70 }
    ]
  }
];

export const RECENT_UPDATES = [
  {
    id: "UPD-101",
    timestamp: "2 mins ago",
    type: "Critical",
    badge: "ROUTE BLOCKED",
    title: "NH-16 Delta Bridge Overflown by Tidal Inrush",
    description: "Water levels at Milepost 44 reached 0.6m above road surface. All non-amphibious transport diverted to Canal East Bypass.",
    source: "State Highway Patrol & Live Sensors",
    coordinates: "19.821 N, 85.814 E"
  },
  {
    id: "UPD-102",
    timestamp: "8 mins ago",
    type: "Warning",
    badge: "AI PREDICTION ALERT",
    title: "Surge Probability in Sector 2 Escalated to 89%",
    description: "Meteorological model ensemble confirms rapid intensification. Project Shelter ML engine auto-adjusts water allocation by +18,000L for Sector 2.",
    source: "Project Shelter Predictive Core v2.4",
    coordinates: "Mangrove Basin Grid 4"
  },
  {
    id: "UPD-103",
    timestamp: "18 mins ago",
    type: "Success",
    badge: "DELIVERY CONFIRMED",
    title: "Ground Logistics Taskforce Beta Arrived at Arena Dome",
    description: "15,000 blankets and 8,000 emergency meals unloaded and cataloged into warehouse management. 18,450 refugees secured.",
    source: "District Relief Officer",
    coordinates: "District Arena Facility"
  },
  {
    id: "UPD-104",
    timestamp: "29 mins ago",
    type: "Info",
    badge: "AIR DISPATCH",
    title: "Drone Squadron Delta Deployed with Specialized Pediatric Meds",
    description: "8 automated heavy-lift copters airborne towards isolated island settlement with zero road access.",
    source: "Naval Forward Air Command",
    coordinates: "Air Corridor Victor-3"
  },
  {
    id: "UPD-105",
    timestamp: "45 mins ago",
    type: "Success",
    badge: "POWER RESTORED",
    title: "Auxiliary 120kVA Genset Activated at Delta Apex Relief Hub",
    description: "Cold storage for vaccines and emergency operating theater operational on isolated micro-grid.",
    source: "Field Engineering Team 4",
    coordinates: "Relief Hub 1"
  },
  {
    id: "UPD-106",
    timestamp: "1 hour ago",
    type: "Critical",
    badge: "EVACUATION ORDER",
    title: "Red Alert Mandatory Evacuation Ordered for Ward 7 to 11",
    description: "State Disaster Authority orders immediate movement of remaining 14,000 residents before midnight squall.",
    source: "State Emergency Operations Center (SEOC)",
    coordinates: "Coastal Ward Strip"
  }
];

// Predictive Model Insights for Demand Prediction Module
export const ML_FEATURE_IMPORTANCE = [
  { feature: "Rainfall Intensity (Past 6h & Next 12h)", weight: 34, description: "Hydrological soil saturation & runoff rate" },
  { feature: "Topographic Elevation & Slope", weight: 26, description: "Inundation bowl depth & natural drainage choke points" },
  { feature: "Demographic Vulnerability Index", weight: 18, description: "Children, elderly ratio & kutchha housing density" },
  { feature: "Distance to Saltwater Embankments", weight: 14, description: "Tidal surge backflow exposure risk" },
  { feature: "Local Bottleneck / Road Cut-off Metric", weight: 8, description: "Historical cutoff probability during 200+ mm events" }
];

export const ROAD_NETWORK_SEGMENTS = [
  {
    id: "RD-01",
    name: "NH-16 Coastal Trunk Expressway",
    segment: "Milepost 38 to 56 (Delta Sector)",
    status: "Submerged / Impassable",
    riskScore: 98,
    waterDepth: "0.65m standing water",
    aiRecommendation: "Reroute all wheeled convoys to Ridge Canal Route",
    clearingETA: "Landfall + 14 hrs",
    bypassAvailable: true,
    bypassName: "Eastern Canal Arterial (Route 4-B)"
  },
  {
    id: "RD-02",
    name: "Eastern Canal Arterial (Route 4-B)",
    segment: "Junction 9 to Delta Apex Hub",
    status: "Passable (High-Clearance & Heavy)",
    riskScore: 35,
    waterDepth: "0.08m minor puddling",
    aiRecommendation: "Recommended primary relief corridor; 45 km/h limit",
    clearingETA: "Open & Patrolled",
    bypassAvailable: false,
    bypassName: "N/A - Primary Safe Route"
  },
  {
    id: "RD-03",
    name: "Mangrove Estuary Causeway Bridge",
    segment: "Bridge 14 over Tidal Creek",
    status: "Structural Watch / High Risk",
    riskScore: 82,
    waterDepth: "Approaching girder level (0.2m freeboard)",
    aiRecommendation: "Restricted to emergency reconnaissance; No 16T+ trucks",
    clearingETA: "Subject to High Tide at 02:30 AM",
    bypassAvailable: true,
    bypassName: "Marine Boat Ferry Corridor"
  },
  {
    id: "RD-04",
    name: "Western Foothills Bypass (SH-22)",
    segment: "Kilometer 12 to 28",
    status: "Passable / Clear",
    riskScore: 18,
    waterDepth: "Dry surface, continuous drainage",
    aiRecommendation: "Clear for all bulk grain & fuel tankers from Central Depot",
    clearingETA: "Fully Operational",
    bypassAvailable: false,
    bypassName: "N/A"
  },
  {
    id: "RD-05",
    name: "Lagoon Coastal Fishery Road",
    segment: "Embankment Service Road South",
    status: "Compromised / Dyke Slump",
    riskScore: 88,
    waterDepth: "Erosion crack 12m wide at Pier 3",
    aiRecommendation: "Closed to civil vehicles; Military engineering unit on-site",
    clearingETA: "Repair in progress (est 4 hours)",
    bypassAvailable: true,
    bypassName: "South Beach Dune Trail"
  }
];

export const RESOURCE_ALLOCATION_MATRIX = [
  {
    hub: "Central Reserve Depot",
    targetCenter: "Delta Apex Hub (Hub-1)",
    resource: "Drinking Water (Bulk 10L)",
    allocatedQty: "65,000 Liters",
    urgencyPriority: "P1 - Critical",
    transitMode: "Amphibious Fleet 1",
    status: "En Route (ETA 38m)",
    deficitSolvedPct: 49.0
  },
  {
    hub: "Central Reserve Depot",
    targetCenter: "District Sports Arena",
    resource: "Ready-to-Eat Ration Kits",
    allocatedQty: "24,000 Packs",
    urgencyPriority: "P2 - High",
    transitMode: "Heavy Freight Convoy Beta",
    status: "Delivered & Stocked",
    deficitSolvedPct: 100.0
  },
  {
    hub: "Naval Forward Airbase",
    targetCenter: "Mangrove Community Dome",
    resource: "Emergency Trauma & Antibiotics",
    allocatedQty: "2,400 Kits",
    urgencyPriority: "P1 - Critical",
    transitMode: "Drone Air-Wing 2",
    status: "In Flight (ETA 14m)",
    deficitSolvedPct: 84.5
  },
  {
    hub: "Coastal Forward Base",
    targetCenter: "Lagoon Port Technical College",
    resource: "Sanitation & Water Purifiers",
    allocatedQty: "850 Family Units",
    urgencyPriority: "P2 - High",
    transitMode: "River Catamarans",
    status: "Docking (ETA 8m)",
    deficitSolvedPct: 62.0
  },
  {
    hub: "Central Reserve Depot",
    targetCenter: "Highland Seminary Base",
    resource: "Emergency Blankets & Tarps",
    allocatedQty: "4,000 Sets",
    urgencyPriority: "P3 - Moderate",
    transitMode: "Standard Road Convoy",
    status: "Loading at Depot",
    deficitSolvedPct: 91.0
  }
];

