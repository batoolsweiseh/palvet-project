const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const petRoutes = require('./routes/petRoutes');
const medicalRoutes = require('./routes/medicalRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/pets', petRoutes);
app.use('/api/medical-records', medicalRoutes);
app.use('/api/owners', ownerRoutes);

// Base route
app.get('/', (req, res) => {
    res.json({
        message: 'Pets Management API',
        version: '1.0.0',
        endpoints: {
            pets: '/api/pets',
            medicalRecords: '/api/medical-records',
            owners: '/api/owners'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something broke!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`📍 API URL: http://localhost:${PORT}`);
});

module.exports = app;
