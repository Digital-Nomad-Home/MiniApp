const express = require('express');
const mongoose = require('mongoose');
const transactionRoutes = require('./routes/transaction');

const app = express();
app.use(express.json());

// Routes
app.use('/api/transaction', transactionRoutes);

// Connect to MongoDB (adjust URI)
mongoose.connect('mongodb://localhost:27017/digital-nomad', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));