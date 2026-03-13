const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route
app.use('/', (req, res) => {
    res.send('Maa Project Server is Running');
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/maa_db')
    .then(() => console.log('MongoDB Connected...'))
    .catch(err => console.log('DB Connection Error:', err));

app.listen(PORT, () => {
    console.log(`Server is moving on port ${PORT}`);
});
