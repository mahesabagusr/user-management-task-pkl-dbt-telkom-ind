const express = require('express');
const { homeStart, getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout, getHistory } = require('../controller/userController')
const { verifyOtp, resendOtp } = require('../controller/otpController');
const { validateToken } = require('../middlewares/jwt')
const router = express.Router()

router.get('/hello', homeStart);
router.post('/register', userRegister);
router.post('/verify', verifyOtp);
// router.post('/resendotp', resendOtp);
router.post('/login', userLogin);
router.get('/users', validateToken, getUser);
router.put('/users/changeFullname', validateToken, updateNamaLengkap);
router.put('/users/changePassword', validateToken, updatePassword);
router.get('/users/history', validateToken, getHistory);
router.put('/users/logout', validateToken, userLogout);

module.exports = router;