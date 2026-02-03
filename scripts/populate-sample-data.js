const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, Timestamp } = require('firebase/firestore');

// Firebase config - replace with your actual config
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample data
const sampleDatasets = [
  {
    name: 'Air Quality Mumbai 2024',
    description: 'Daily air quality measurements from Mumbai monitoring stations',
    dataType: 'air_quality',
    sensitivityLevel: 'public',
    owner: 'sample-provider-uid', // Replace with actual user UID
    ownerEmail: 'provider@example.com',
    createdAt: Timestamp.fromDate(new Date('2024-01-01')),
    retentionPeriod: 365,
    expiresAt: Timestamp.fromDate(new Date('2025-01-01')),
    data: [
      { date: '2024-01-01', location: 'Mumbai', pm25: 45, pm10: 78, aqi: 85, temperature: 28, humidity: 65 },
      { date: '2024-01-02', location: 'Mumbai', pm25: 52, pm10: 82, aqi: 92, temperature: 29, humidity: 68 },
      { date: '2024-01-03', location: 'Mumbai', pm25: 38, pm10: 65, aqi: 72, temperature: 27, humidity: 70 },
      { date: '2024-01-04', location: 'Mumbai', pm25: 41, pm10: 71, aqi: 78, temperature: 28, humidity: 67 },
      { date: '2024-01-05', location: 'Mumbai', pm25: 49, pm10: 80, aqi: 88, temperature: 30, humidity: 64 },
    ],
    metadata: {
      rowCount: 5,
      columnNames: ['date', 'location', 'pm25', 'pm10', 'aqi', 'temperature', 'humidity'],
      fileSize: 1024,
      uploadedFileName: 'mumbai_air_quality.csv',
    },
    tags: ['mumbai', 'air-quality', '2024'],
  },
  {
    name: 'Water Quality River A',
    description: 'Water quality monitoring data from River A',
    dataType: 'water_quality',
    sensitivityLevel: 'sensitive',
    owner: 'sample-provider-uid', // Replace with actual user UID
    ownerEmail: 'provider@example.com',
    createdAt: Timestamp.fromDate(new Date('2024-01-02')),
    retentionPeriod: 180,
    expiresAt: Timestamp.fromDate(new Date('2024-07-01')),
    data: [
      { date: '2024-01-01', site: 'River A', pH: 7.2, dissolvedOxygen: 6.5, turbidity: 12, temperature: 22 },
      { date: '2024-01-02', site: 'River A', pH: 7.1, dissolvedOxygen: 6.8, turbidity: 10, temperature: 23 },
      { date: '2024-01-03', site: 'River A', pH: 7.3, dissolvedOxygen: 6.2, turbidity: 15, temperature: 22 },
    ],
    metadata: {
      rowCount: 3,
      columnNames: ['date', 'site', 'pH', 'dissolvedOxygen', 'turbidity', 'temperature'],
      fileSize: 512,
      uploadedFileName: 'river_a_water_quality.json',
    },
    tags: ['water-quality', 'river-a'],
  },
  {
    name: 'Noise Pollution Delhi',
    description: 'Noise level measurements from Delhi city center',
    dataType: 'noise_pollution',
    sensitivityLevel: 'restricted',
    owner: 'sample-admin-uid', // Replace with actual admin UID
    ownerEmail: 'admin@example.com',
    createdAt: Timestamp.fromDate(new Date('2024-01-03')),
    retentionPeriod: 90,
    expiresAt: Timestamp.fromDate(new Date('2024-04-03')),
    data: [
      { date: '2024-01-01', location: 'Delhi Center', noiseLevel: 75, time: '08:00' },
      { date: '2024-01-01', location: 'Delhi Center', noiseLevel: 82, time: '12:00' },
      { date: '2024-01-01', location: 'Delhi Center', noiseLevel: 90, time: '18:00' },
    ],
    metadata: {
      rowCount: 3,
      columnNames: ['date', 'location', 'noiseLevel', 'time'],
      fileSize: 256,
      uploadedFileName: 'delhi_noise_pollution.csv',
    },
    tags: ['delhi', 'noise-pollution'],
  },
];

async function populateSampleData() {
  try {
    console.log('Adding sample datasets...');

    for (const dataset of sampleDatasets) {
      const docRef = await addDoc(collection(db, 'datasets'), dataset);
      console.log(`Added dataset: ${dataset.name} (ID: ${docRef.id})`);
    }

    console.log('Sample data populated successfully!');
  } catch (error) {
    console.error('Error populating sample data:', error);
  }
}

populateSampleData();
