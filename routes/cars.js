const express = require('express');
const router = express.Router();

// We'll wire up real Firestore in Phase 3.
// For now, return hardcoded data so we can build the frontend.
const FALLBACK_CARS = [
  {
    id: '1',
    make: 'Porsche',
    model: 'Cayenne',
    year: 2025,
    monthlyLease: 1199,
    termMonths: 36,
    imageUrl: 'https://storage.googleapis.com/carisma-images-secret-backbone-496319-r4/cars/porsche-cayenne.jpg',
    available: true,
  },
  {
    id: '2',
    make: 'BMW',
    model: 'X5',
    year: 2025,
    monthlyLease: 899,
    termMonths: 36,
    imageUrl: 'https://storage.googleapis.com/carisma-images-secret-backbone-496319-r4/cars/bmw-x5.jpg',
    available: true,
  },
  {
    id: '3',
    make: 'Mercedes-Benz',
    model: 'GLE 450',
    year: 2025,
    monthlyLease: 949,
    termMonths: 36,
    imageUrl: 'https://storage.googleapis.com/carisma-images-secret-backbone-496319-r4/cars/mercedes-gle.jpg',
    available: true,
  },
  {
    id: '4',
    make: 'Audi',
    model: 'Q7',
    year: 2025,
    monthlyLease: 879,
    termMonths: 36,
    imageUrl: 'https://storage.googleapis.com/carisma-images-secret-backbone-496319-r4/cars/audi-q7.jpg',
    available: true,
  },
];

router.get('/', async (req, res) => {
  try {
    // Real Firestore call goes here in Phase 3
    const { Firestore } = require('@google-cloud/firestore');
    if (process.env.USE_FIRESTORE === 'true') {
      const db = new Firestore();
      const snapshot = await db
        .collection('cars')
        .where('available', '==', true)
        .get();
      const cars = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      return res.json(cars);
    }
    res.json(FALLBACK_CARS);
  } catch (err) {
    console.error('cars route error:', err);
    res.json(FALLBACK_CARS); // graceful fallback
  }
});

module.exports = router;