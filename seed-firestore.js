const { Firestore } = require('@google-cloud/firestore');

const BUCKET = process.env.BUCKET_NAME || 'carisma-images-secret-backbone-496319-r4';
const imgUrl = (filename) => `https://storage.googleapis.com/${BUCKET}/cars/${filename}`;

const cars = [
  {
    make: 'Porsche',
    model: 'Cayenne',
    year: 2025,
    monthlyLease: 1199,
    termMonths: 36,
    imageUrl: imgUrl('porsche-cayenne.jpg'),
    available: true,
    category: 'Luxury SUV',
  },
  {
    make: 'BMW',
    model: 'X5',
    year: 2025,
    monthlyLease: 899,
    termMonths: 36,
    imageUrl: imgUrl('bmw-x5.jpg'),
    available: true,
    category: 'Luxury SUV',
  },
  {
    make: 'Mercedes-Benz',
    model: 'GLE 450',
    year: 2025,
    monthlyLease: 949,
    termMonths: 36,
    imageUrl: imgUrl('mercedes-gle.jpg'),
    available: true,
    category: 'Luxury SUV',
  },
  {
    make: 'Audi',
    model: 'Q7',
    year: 2025,
    monthlyLease: 879,
    termMonths: 36,
    imageUrl: imgUrl('audi-q7.jpg'),
    available: true,
    category: 'Luxury SUV',
  },
];

async function seed() {
  const db = new Firestore();
  const batch = db.batch();

  // Clear existing cars first (in case we re-run this)
  const existing = await db.collection('cars').get();
  existing.docs.forEach((doc) => batch.delete(doc.ref));

  // Add the new ones
  cars.forEach((car) => {
    const ref = db.collection('cars').doc();
    batch.set(ref, { ...car, createdAt: Firestore.Timestamp.now() });
  });

  await batch.commit();
  console.log(`✓ Seeded ${cars.length} cars into Firestore`);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});