
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads folder if it does not exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Uploaded documents access
app.use('/uploads', express.static('uploads'));

// Home route
app.get('/', (req, res) => {
    res.send('Student Admission Portal API is Running');
});

// Admission routes
app.use('/api/admissions', require('./routes/admissionRoutes'));

// Error handler
app.use((err, req, res, next) => {
    res.status(400).json({
        message: err.message || 'Something went wrong'
    });
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully');

        const PORT = process.env.PORT || 5009;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message);
    });
