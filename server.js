require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');

const carsRouter = require('./routes/cars');
const quotesRouter = require('./routes/quotes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/cars', carsRouter);
app.use('/api/quotes', quotesRouter);

// health check for load balancers / k8s probes
app.get('/health', (req, res) => res.status(200).send('ok'));

app.get('/api/deployment', (req, res) => {
  res.json({ deployment: process.env.DEPLOYMENT_MODE || 'local' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Carisma Auto running on port ${PORT}`);
});