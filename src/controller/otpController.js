const sequelize = require('../config/Db');
const store = require('store');
const { otpSchema } = require('../models/userSchema')
const { client } = require('../config/elasticSearch')
const { sendMail, generateOtp } = require('../helpers/sendEmail');

const verifyOtp = async (req, res) => {
    try {
        const { error, value } = otpSchema.validate(req.body, { abortEarly: false });

        if (error) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Verifikasi Gagal, ${error.message}`
            })
            return response
        };

        const { email, otp } = req.body;

        const user = store.get('data')

        if (!user) {
            const response = res.status(400).json({
                status: 'fail',
                message: 'Verifikasi Gagal, data tidak ada',
            });
            return response
        }

        //if email doesn't exist
        if (user.email !== email) {
            const response = res.status(400).json({
                status: 'fail',
                message: 'Verifikasi Gagal, Email tidak ditemukan',
            });
            return response
        }

        //if otp code wrong
        if (user.otp !== otp) {
            const response = res.status(400).json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Salah',
            });
            return response
        }

        const date = Date.now()

        //if otp code was expired
        if (user.expirationTime < date) {
            const response = res.status(400).json({
                status: 'fail',
                message: 'Verifikasi Gagal, Kode OTP Kadaluarsa',
            });
            return response
        }

        //if success
        const [data, metadata] = await sequelize.query('INSERT INTO users (username, namaLengkap, email, password, signature, verified, otp, expiredDate) VALUES (?,?,?,?,?,?,?,?)', {
            replacements: [user.username, user.namaLengkap, user.email, user.password, user.signature, true, user.otp, user.expirationTime]
        })

        // client.index({
        //     index: 'users',
        //     body: user
        // })

        const response = res.status(200).json({
            status: 'success',
            message: 'Verifikasi Berhasil, Silakkan masuk ke Menu Login',
        });
        return response

    } catch (err) {
        throw new Error(err)
    }
}

// const resendOtp = async (req, res) => {
//     try {
//         const { email } = req.body;
//         const { otp, expirationTime } = generateOtp();

//         const [data] = await sequelize.query('SELECT * FROM users WHERE email = ?', {
//             replacements: [email]
//         })

//         if (!data[0]) {
//             const response = res.status(403).json({
//                 status: 'fail',
//                 message: 'Resend OTP Gagal, Harap masukkan email yang benar ',
//             })
//             return response
//         }

//         if (data[0].verified) {
//             const response = res.status(200).json({
//                 status: 'fail',
//                 message: 'Resend OTP Gagal, Akun kamu sudah di verifikasi',
//             });
//             return response
//         }

//         const result = await sendMail(email, otp)

//         if (!result) {
//             const response = res.status(502).json({
//                 status: 'fail',
//                 message: 'Resend OTP Gagal, Kode verifikasi gagal dikirim ',
//             })
//             return response
//         }

//         const [update] = await sequelize.query('UPDATE users SET otp = ?, expiredDate = ? WHERE email = ?', {
//             replacements: [otp, expirationTime, email]
//         })

//         const response = res.status(200).json({
//             status: 'success',
//             message: 'Resend OTP Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu ',
//             metadata: update
//         });
//         return response

//     } catch (err) {
//         const response = res.status(500).json({
//             status: 'fail',
//             message: `Resend OTP Gagal, ${err.message}`,
//         });
//         return response
//     }

// }

module.exports = { verifyOtp }