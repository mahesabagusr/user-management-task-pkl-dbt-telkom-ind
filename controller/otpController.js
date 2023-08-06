const sequelize = require('../dbconfig/Db');
const store = require('store');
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

        const user = store.get('data')

        console.log(user)

        if (!user) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, data tidak ada',
            });
            response.status(400)
            return response
        }

        //if email doesn't exist
        if (user.email !== email) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Email tidak ditemukan',
            });
            response.status(400)
            return response
        }

        //if otp code wrong
        if (user.otp !== otp) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Salah',
            });
            response.status(400)
            return response
        }

        const date = Date.now()

        //if otp code was expired
        if (user.expirationTime < date) {
            const response = res.json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Kadaluarsa',
            });
            response.status(200)
            return response
        }

        //if success
        const [data, metadata] = await sequelize.query('INSERT INTO users (username, namaLengkap, email, password, signature, verified, otp, expiredDate, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?)', {
            replacements: [user.username, user.namaLengkap, user.email, user.password, user.signature, true, user.otp, user.expirationTime, user.createdAt, user.updatedAt]
        })

        const response = res.json({
            status: 'success',
            message: 'Verifikasi Berhasil, Silakkan masuk ke Menu Login',
            metadata: metadata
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