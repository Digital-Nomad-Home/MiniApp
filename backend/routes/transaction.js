const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

router.post('/transfer', transactionController.transfer);
router.get('/history', transactionController.getHistory);
router.get('/balance', transactionController.getBalance);

module.exports = router;