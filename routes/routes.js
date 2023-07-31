const express = require('express');
const { homeStart, getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout } = require('../controller/handler')
const { validateToken } = require('../auth/jwt')
const router = express.Router()

router.get('/', homeStart);
router.post('/register', userRegister);
router.post('/login', userLogin);
router.get('/users', validateToken, getUser);
router.put('/users/changeFullname', validateToken, updateNamaLengkap);
router.put('/users/changePassword', validateToken, updatePassword);
router.put('/logout', validateToken, userLogout);

module.exports = router;