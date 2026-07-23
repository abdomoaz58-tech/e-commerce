const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUsers, deleteUser } = require('../controllers/user.controller');

// المسارات الحالية
router.post('/register', registerUser);
router.post('/login', loginUser);

// المسارات الجديدة للداشبورد
router.get('/', getUsers);
router.delete('/:id', deleteUser);

module.exports = router;