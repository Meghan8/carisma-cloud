const express = require('express');
const router = express.Router();

let pool = null;
let pubsub = null;

// Lazy-init so local dev without DB still works
function getPool() {
  if (pool) return pool;
  if (process.env.USE_CLOUD_SQL !== 'true') return null;

  const mysql = require('mysql2/promise');
  pool = mysql.createPool({
    socketPath: `${process.env.DB_SOCKET_PATH || '/cloudsql'}/${process.env.INSTANCE_CONNECTION_NAME}`,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    connectionLimit: 5,
  });
  return pool;
}

function getPubSub() {
  if (pubsub) return pubsub;
  if (process.env.USE_PUBSUB !== 'true') return null;
  const { PubSub } = require('@google-cloud/pubsub');
  pubsub = new PubSub();
  return pubsub;
}

router.post('/', async (req, res) => {
  const { firstName, email, subject, message } = req.body;

  if (!email || !subject) {
    return res.status(400).json({ error: 'email and subject are required' });
  }

  try {
    const db = getPool();
    if (db) {
      await db.query(
        'INSERT INTO quotes (first_name, email, subject, message) VALUES (?, ?, ?, ?)',
        [firstName || '', email, subject, message || '']
      );
      console.log('Quote saved to Cloud SQL');
    } else {
      console.log('Cloud SQL not configured, quote logged only:', email);
    }

    const ps = getPubSub();
    if (ps) {
      await ps.topic('new-quote').publishMessage({
        json: { firstName, email, subject },
      });
      console.log('Pub/Sub event published');
    }

    res.json({ ok: true, message: 'Quote received!' });
  } catch (err) {
    console.error('quote submission error:', err);
    res.status(500).json({ error: 'submission failed' });
  }
});

module.exports = router;