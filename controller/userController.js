const { createToken } = require('../middlewares/jwt');
const { userSchema, passwordSchema, namaLengkapShema, loginSchema } = require('../models/userSchema.js');
const { sendMail, generateOtp } = require('../helpers/sendEmail')
const { nanoid } = require('nanoid');
const store = require('store')
const sequelize = require('../dbconfig/Db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config({
    path: '.env'
});

const homeStart = (req, res) => {
    const url = process.env.EXPRESS_PORT; // Use the HapiUrl instance if required

    const response = res.status(200).json({
        status: 'Success',
        message: `Server Started at : ${url}`
    });

    response.status(200);
    return response;
};

const userRegister = async (req, res) => {
    try {
        // validation UserSchema
        const { error, value } = userSchema.validate(req.body, { abortEarly: false });

        if (error) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal menambahkan Users, ${error.message}`
            })
            return response
        };

        const { username, namaLengkap, email, password } = req.body;

        //validation if Email exists
        const [emailExist] = await sequelize.query('SELECT COUNT(*) as cnt FROM users WHERE email = ? ', {
            replacements: [email]
        });

        if (emailExist[0].cnt >= 1) {
            const response = res.status(409).json({
                status: 'fail',
                message: 'Gagal menambahkan Users, Email sudah ada',
            })
            return response
        };

        //validation if username exists
        const [usernameExist] = await sequelize.query('SELECT COUNT(*) as cnt FROM users WHERE username = ? ', {
            replacements: [username]
        });

        if (usernameExist[0].cnt >= 1) {
            const response = res.status(409).json({
                status: 'fail',
                message: 'Gagal menambahkan Users, Username sudah ada',
            })

            return response
        };

        //Generate OTP and send email 
        const { otp, expirationTime } = await generateOtp()
        const success = await sendMail(email, otp)

        if (!success) {
            const response = res.status(502).json({
                status: 'fail',
                message: 'Register Gagal, Kode verifikasi gagal dikirim',
            })
            return response
        }

        //if success
        const signature = nanoid(4);
        const hashPassword = await bcrypt.hash(password, 10);
        const verified = false;

        store.set('data', {
            username: username, namaLengkap: namaLengkap, email: email, password: hashPassword, signature: signature, verified: verified, otp: otp, expirationTime: expirationTime
        })

        const response = res.status(200).json({
            status: 'success',
            message: 'Register Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu',
        })
        return response


    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            messages: `Gagal Register, ${err.message}`
        })
        return response
    };
};

const userLogin = async (req, res) => {
    try {
        // validation UserSchema
        const { error, value } = loginSchema.validate(req.body, { abortEarly: false });

        if (error) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Login, ${error.message}`
            })
            return response
        };
        const { username, email, password } = req.body

        const [data] = await sequelize.query('SELECT * FROM users WHERE username = ? OR email = ?', {
            replacements: [username || "", email || ""]
        });

        //if data was undifined
        if (!data[0]) {
            const response = res.status(403).json({
                status: 'fail',
                message: 'Gagal Login, Username atau email salah',
            })
            return response
        };

        //Password validation
        const isValid = await bcrypt.compare(password, data[0].password)

        if (!isValid) {
            const response = res.status(403).json({
                status: 'fail',
                message: 'Gagal Login, Password salah',
            })
            return response
        };

        //if the email has not been verified
        if (!data[0].verified) {
            const response = res.status(401).json({
                status: 'fail',
                message: 'Gagal Login, Email Belum Diverifikasi',
            })
            return response
        }

        //Create Access Token with data entered from user
        const accessToken = await createToken(data[0])
        const activity = 'Login'

        store.set('token', accessToken)

        const [metadata] = await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, data[0].id]
        })

        const response = res.status(200).json({
            status: 'success',
            message: 'Login Berhasil',
            data: {
                username: data[0].username,
                namaLengkap: data[0].namaLengkap,
                email: data[0].email,
                jwt: accessToken,
            },
        })
        return response

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Login, ${err.message}`
        })
        return response
    }
}

const getUser = async (req, res) => {
    try {
        //Decode Token to get Data
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
            replacements: [decode.id, decode.signature]
        });

        if (!data[0]) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Get Users, Akun Telah Logout`
            })
            return response
        };

        const response = res.status(200).json({
            status: 'success',
            message: 'data berhasil ditemukan',
            data: {
                id: data[0].id,
                username: data[0].username,
                email: data[0].email,
                namaLengkap: data[0].namaLengkap,
                status: (data[0].verified ? 'verified' : 'unverified'),
                createdAt: data[0].createdAt

            }
        });
        return response;

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Get Users, ${err.message}`
        })
        return response
    }
}

const updateNamaLengkap = async (req, res) => {
    try {
        //Validate NamaLengkapSchema
        const { error, value } = namaLengkapShema.validate(req.body)

        if (error) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, ${error.message}`
            })
            return response
        }

        //Decode Token to get Data
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
            replacements: [decode.id, decode.signature]
        })

        if (!data[0]) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, Akun Telah Logout`
            })
            return response
        }

        const { namaLengkap } = req.body

        if (data[0].namaLengkap === namaLengkap) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, Nama Lengkap Lama dan baru sama`
            })
            return response
        }

        //if Success
        const activity = 'Update Nama Lengkap'

        const [metadata] = await sequelize.query('UPDATE users SET namaLengkap = ? WHERE id = ? AND signature = ?', {
            replacements: [namaLengkap, decode.id, decode.signature]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        const response = res.status(200).json({
            status: 'success',
            message: 'data berhasil Di Update',
        });
        return response;

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Update Nama Lengkap, ${err.message}`
        })
        return response
    }
};

const updatePassword = async (req, res) => {
    try {
        //validate Password with Schema
        const { error, value } = passwordSchema.validate(req.body)

        if (error) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Password, ${error.message}`
            })
            return response
        };

        //Decode Token to get Data
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
            replacements: [decode.id, decode.signature]
        });

        if (!data[0]) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Password, Akun Telah Logout`
            })
            return response
        };

        const { password, newPassword, confirmPassword } = req.body;

        //Compare Password with old Password
        const isValid = await bcrypt.compare(password, data[0].password);

        if (!isValid) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Password, Password yang anda masukkan salah`
            })

            return response
        };

        //validate if new password is same as old password
        if (newPassword === password) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Update Password, Password baru dan Password lama anda sama`
            })
            return response
        };

        //if success
        const hashPassword = await bcrypt.hash(newPassword, 10)
        const activity = 'Update Password'

        const [metadata] = await sequelize.query('UPDATE users SET password = ? WHERE id = ? AND signature = ? ', {
            replacements: [hashPassword, decode.id, decode.signature]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        const response = res.status(200).json({
            status: 'success',
            message: 'data berhasil Di Update',
            metadata: metadata
        });
        return response;

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Update Password, ${err.message}`
        })
        return response
    }
}

const getHistory = async (req, res) => {
    try {
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const [data] = await sequelize.query('SELECT * FROM history WHERE userId = ? ORDER BY historyId DESC', {
            replacements: [decode.id]
        })

        const activities = data.map(item => {
            const data = { Activity: item.activity, UpdatedAt: item.updatedAt }
            return data
        });

        const response = res.status(200).json({
            status: 'success',
            message: 'Berhasil Get Riwayat',
            data: activities
        })
        return response;

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Get Riwayat, ${err.message}`
        })
        return response
    }
}

const userLogout = async (req, res) => {
    try {
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const signature = nanoid(6)
        const activity = 'Logout'

        const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
            replacements: [decode.id, decode.signature]
        })

        if (!data[0]) {
            const response = res.status(400).json({
                status: 'fail',
                message: `Gagal Logout, Akun Telah Logout`
            })
            return response
        }

        await sequelize.query('UPDATE users SET signature = ? WHERE id = ? AND signature = ?', {
            replacements: [signature, decode.id, decode.signature]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        if (data) {
            const response = res.status(200).json({
                status: 'success',
                message: 'Berhasil Logout, JWT token berhasil di revoke'
            })
            return response;
        }

    } catch (err) {
        const response = res.status(500).json({
            status: 'fail',
            message: `Gagal Logout, ${err.message}`
        })
        return response
    }
}

module.exports = {
    homeStart, getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout, getHistory
}