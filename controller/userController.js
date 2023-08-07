const { createToken } = require('../middlewares/jwt');
const { userSchema, passwordSchema, namaLengkapShema } = require('../models/userSchema.js');
const { sendMail, generateOtp } = require('../helpers/sendEmail')
const { date } = require('../helpers/date')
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

    const response = res.json({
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
            const response = res.json({
                status: 'fail',
                message: `Gagal menambahkan Users, ${error.message}`
            })
            response.status(400)
            return response
        };

        const { username, namaLengkap, email, password } = req.body;

        //validation if Email exists
        const [emailExist] = await sequelize.query('SELECT COUNT(*) as cnt FROM users WHERE email = ? ', {
            replacements: [email]
        });

        if (emailExist[0].cnt >= 1) {
            const response = res.json({
                status: 'fail',
                message: 'Gagal menambahkan Users, Email sudah ada ',
            })
            response.status(409);
            return response
        };

        //validation if username exists
        const [usernameExist] = await sequelize.query('SELECT COUNT(*) as cnt FROM users WHERE username = ? ', {
            replacements: [username]
        });

        if (usernameExist[0].cnt >= 1) {
            const response = res.json({
                status: 'fail',
                message: 'Gagal menambahkan Users, Username sudah ada ',
            })
            response.status(409);
            return response
        };

        //Generate OTP and send email 
        const { otp, expirationTime } = await generateOtp()
        const success = await sendMail(email, otp)

        if (!success) {
            const response = res.json({
                status: 'fail',
                message: 'Register Gagal, Kode verifikasi gagal dikirim ',
            })
            response.status(502)
            return response
        }

        //if success
        const createdAt = date;
        const updatedAt = createdAt;
        const signature = nanoid(4);
        const hashPassword = await bcrypt.hash(password, 10);
        const verified = false;

        store.set('data', {
            username: username, namaLengkap: namaLengkap, email: email, password: hashPassword, signature: signature, verified: verified, otp: otp, expirationTime: expirationTime, createdAt: createdAt, updatedAt: updatedAt
        })

        const response = res.json({
            status: 'success',
            message: 'Register Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu ',
        })
        response.status(200)
        return response


    } catch (err) {
        const response = res.json({
            status: 'fail',
            messages: `Gagal Register, ${err.message}`
        })
        response.status(500)
        return response
    };
};

const userLogin = async (req, res) => {
    try {
        const { username, email, password } = req.body

        const [data] = await sequelize.query('SELECT * FROM users WHERE username = ? OR email = ?', {
            replacements: [username || "", email || ""]
        });

        //if data was undifined
        if (!data[0]) {
            const response = res.json({
                status: 'fail',
                message: 'Gagal Login, Username atau email salah ',
            })
            response.status(403);
            return response
        };

        //Password validation
        const isValid = await bcrypt.compare(password, data[0].password)

        if (!isValid) {
            const response = res.json({
                status: 'fail',
                message: 'Gagal Login, Password salah ',
            })
            response.status(403);
            return response
        };

        //if the email has not been verified
        if (!data[0].verified) {
            const response = res.json({
                status: 'fail',
                message: 'Gagal Login, Email Belum Diverifikasi ',
            })
            response.status(401);
            return response
        }

        //Create Access Token with data entered from user
        const accessToken = await createToken(data[0])
        const activity = [`Login - ${date}`]

        const [metadata] = await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, data[0].id]
        })

        const response = res.json({
            status: 'success',
            messages: 'Login Berhasil',
            data: {
                username: data[0].username,
                namaLengkap: data[0].namaLengkap,
                email: data[0].email,
                jwt: accessToken,
            },

        })
        response.status(200)
        return response

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Login, ${err.message}`
        })
        response.status(500)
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
            const response = res.json({
                status: 'fail',
                message: `Gagal Get Users, ${err.message}`
            })
            response.status(400)
            return response
        };

        const response = res.json({
            status: 'success',
            messsage: 'data berhasil ditemukan',
            data: data
        });
        response.status(200);
        return response;

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Get Users, ${err.message}`
        })
        response.status(500)
        return response
    }

}

const updateNamaLengkap = async (req, res) => {
    try {
        //Validate NamaLengkapSchema
        const { error, value } = namaLengkapShema.validate(req.body)

        if (error) {
            const response = res.json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, ${error.message}`
            })
            response.status(400)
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
            const response = res.json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, ${err.message}`
            })
            response.status(400)
            return response
        }

        const { namaLengkap } = req.body

        if (data[0].namaLengkap === namaLengkap) {
            const response = res.json({
                status: 'fail',
                message: `Gagal Update Nama Lengkap, Nama Lengkap Lama dan baru sama`
            })
            response.status(400)
            return response
        }

        //if Success
        const updatedAt = date
        const activity = [`Update Nama Lengkap - ${date}`]

        const [metadata] = await sequelize.query('UPDATE users SET namaLengkap = ?, updatedAt = ? WHERE id = ? AND signature = ?', {
            replacements: [namaLengkap, updatedAt, decode.id, decode.signature]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        const response = res.json({
            status: 'success',
            messsage: 'data berhasil Di Update',
            metadata: metadata
        });
        response.status(200);
        return response;

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Update Nama Lengkap, ${err.message}`
        })
        response.status(500)
        return response
    }
};

const updatePassword = async (req, res) => {
    try {
        //validate Password with Schema
        const { error, value } = passwordSchema.validate(req.body, { abortEarly: false })

        if (error) {
            const response = res.json({
                status: 'fail',
                message: `Gagal mengupdate Password, ${error.message}`
            })
            response.status(400)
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
            const response = res.json({
                status: 'fail',
                message: `Gagal Get Users, ${err.message}`
            })
            response.status(400)
            return response
        };

        const { password, newPassword, confirmPassword } = req.body;

        //Compare Password with old Password
        const isValid = await bcrypt.compare(password, data[0].password);

        if (!isValid) {
            const response = res.json({
                status: 'fail',
                message: `Gagal mengupdate Password, Password yang anda masukkan salah`
            })
            response.status(400)
            return response
        };

        //validate if new password is same as old password
        if (newPassword === password) {
            const response = res.json({
                status: 'fail',
                message: `Gagal mengupdate Password, Password baru dan Password lama anda sama`
            })
            response.status(400)
            return response
        };

        //if success
        const hashPassword = await bcrypt.hash(newPassword, 10)
        const updatedAt = date
        const activity = [`Update Password - ${date}`]

        const [metadata] = await sequelize.query('UPDATE users SET password = ?, updatedAt = ? WHERE id = ? AND signature = ? ', {
            replacements: [hashPassword, updatedAt, decode.id, decode.signature]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        const response = res.json({
            status: 'success',
            messsage: 'data berhasil Di Update',
            metadata: metadata
        });
        response.status(200);
        return response;

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Update Password, ${err.message}`
        })
        response.status(500)
        return response
    }
}

const getHistory = async (req, res) => {
    try {
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const [data] = await sequelize.query('SELECT * FROM history WHERE userId = ?', {
            replacements: [decode.id]
        })

        const activities = data.map(item => item.activity);

        const response = res.json({
            status: 'success',
            message: 'Berhasil Get Riwayat',
            data: activities
        })
        response.status(200);
        return response;

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Get Riwayat, ${err.message}`
        })
        response.status(500)
        return response
    }
}

const userLogout = async (req, res) => {
    try {
        const { authorization } = req.headers;
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY);

        const signature = nanoid(6)
        const activity = [`Logout - ${date}`]

        const [data] = await sequelize.query('UPDATE users SET signature = ? WHERE id = ?', {
            replacements: [signature, decode.id]
        })

        await sequelize.query('INSERT INTO history (activity, userId) VALUES (?,?) ', {
            replacements: [activity, decode.id]
        });

        if (data) {
            const response = res.json({
                status: 'success',
                message: 'Berhasil Logout, JWT token berhasil di revoke'
            })
            response.status(200);
            return response;
        }

    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Logout, ${err.message}`
        })
        response.status(500)
        return response
    }
}

module.exports = {
    homeStart, getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout, getHistory
}