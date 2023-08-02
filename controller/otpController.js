const sequelize = require('../dbconfig/Db');
const { otpSchema } = require('../models/userSchema')
const { sendMail, generateOtp } = require('../helpers/sendEmail');

const verifyOtp = async (req, res) => {
    try {
        const { error, value } = otpSchema.validate(req.body, { abortEarly: false });

        if (error) {
            const response = res.json({
                status: 'fail',
                message: `Gagal Verifikasi Kode OTP, ${error.message}`
            })
            response.status(400)
            return response
        };

        const { email, otp } = req.body;

        const [data] = await sequelize.query('SELECT * FROM users WHERE email = ?', {
            replacements: [email]
        });

        //if email doesn't exist
        if (!data) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Email tidak ditemukan',
            });
            response.status(400)
            return response
        }

        //if otp code has been verified
        if (data[0].verified) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Akun kamu sudah di verifikasi',
            });
            response.status(402)
            return response
        }

        //if otp code wrong
        if (data[0].otp !== otp) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Salah',
            });
            response.status(400)
            return response
        }

        const date = Date.now()

        //if otp code was expired
        if (data[0].expiredDate < date) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Kadaluarsa',
            });
            response.status(200)
            return response
        }

        //if success
        const [update] = await sequelize.query('UPDATE users SET verified = ?', {
            replacements: [true]
        })

        const response = res.json({
            status: 'success',
            message: 'Verifikasi Berhasil, Silakkan masuk ke Menu Login',
            metadata: update
        });
        response.status(200)
        return response

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Verifikasi Gagal, ${err.message}`,
        });
        response.status(500)
        return response
    }

}

const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        const { otp, expirationTime } = generateOtp();

        const [data] = await sequelize.query('SELECT * FROM users WHERE email = ?', {
            replacements: [email]
        })

        if (!data[0]) {
            const response = res.json({
                status: 'fail',
                message: 'Resend OTP Gagal, Harap masukkan email yang benar ',
            })
            response.status(403)
            return response
        }

        if (data[0].verified) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Akun kamu sudah di verifikasi',
            });
            response.status(200)
            return response
        }

        const result = await sendMail(email, otp)

        if (!result) {
            const response = res.json({
                status: 'fail',
                message: 'Resend OTP Gagal, Kode verifikasi gagal dikirim ',
            })
            response.status(502)
            return response
        }

        const [update] = await sequelize.query('UPDATE users SET otp = ?, expiredDate = ? WHERE email = ?', {
            replacements: [otp, expirationTime, email]
        })

        const response = res.json({
            status: 'success',
            message: 'Resend OTP Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu ',
            metadata: update
        });
        response.status(200)
        return response

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Resend OTP Gagal, ${err.message}`,
        });
        response.status(500)
        return response
    }

}

module.exports = { verifyOtp, resendOtp }