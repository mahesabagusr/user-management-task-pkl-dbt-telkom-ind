const sequelize = require('../dbconfig/Db');
const { createToken } = require('../auth/jwt');
const { userSchema, passwordScheme } = require('../validation/userSchema.js');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Boom = require('@hapi/boom')
const { nanoid } = require('nanoid');
require('dotenv').config({
    path: '.env'
});

const userRegister = async (request, h) => {
    const { username, namaLengkap, email, password } = request.payload;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    const signature = nanoid(4)
    const { error, value } = userSchema.validateAsync(request.payload, { abortEarly: false });
    const hashPassword = await bcrypt.hash(password, 10)

    //validation if Email exists
    const [emailExist] = await sequelize.query('SELECT COUNT(*) as cnt FROM users WHERE email = ? ', {
        replacements: [email]
    });

    if (emailExist[0].cnt >= 1) {
        const response = h.response({
            status: 'fail',
            message: 'Gagal menambahkan Users, Email sudah ada ',
        })
        response.code(409);
        return response
    }

    // validation if error
    if (error) {
        const response = h.response({
            status: 'fail',
            message: `Gagal menambahkan Users, ${error.message}`
        })
        response.code(400)
        return response
    }

    //if success
    const [result, metadata] = await sequelize.query('INSERT INTO users (username, namaLengkap, email, password, signature, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?)',
        {
            replacements: [username, namaLengkap, email, hashPassword, signature, createdAt, updatedAt],
        });

    const response = h.response({
        status: 'success',
        message: 'Register berhasil',
        metadata: metadata,
    })
    response.code(200)
    return response

}

const userLogin = async (request, h) => {
    const { username, email, password } = request.payload

    const [data] = await sequelize.query('SELECT * FROM users WHERE username = ? AND email = ?', {
        replacements: [username, email]
    })
    const accessToken = await createToken(data[0])

    //if data was undifined
    if (!data[0]) {
        const response = h.response({
            status: 'fail',
            message: 'Gagal Menampilkan user Users, Username atau email salah ',
        })
        response.code(403);
        return response
    }

    //Password validation
    const isValid = await bcrypt.compare(password, data[0].password)

    if (!isValid) {
        const response = h.response({
            status: 'fail',
            message: 'Gagal Menampilkan user Users, Password salah ',
        })
        response.code(403);
        return response
    }

    //Create Access Token with data entered from user

    const response = h.response({
        status: 'success',
        messages: 'Login Berhasil',
        data: {
            id: data[0].id,
            username: data[0].username,
            namaLengkap: data[0].namaLengkap,
            email: data[0].email,
            jwt: accessToken,
        },

    })
    response.code(200)
    return response
}

const getUser = async (request, h) => {
    //Decode Token to get Data
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);

    const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
        replacements: [decode.id, decode.signature]
    });

    if (!data[0]) {
        throw Boom.badRequest('Invalid Token')
    };

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil ditemukan',
        data: data
    });
    response.code(200);
    return response;
}

const updateNamaLengkap = async (request, h) => {
    const { namaLengkap } = request.payload
    const updatedAt = new Date().toISOString()
    //Decode Token to get Data
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);

    const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
        replacements: [decode.id, decode.signature]
    })

    //Validate if NamaLengkap doesn't have a Value
    if (namaLengkap === '') {
        const response = h.response({
            status: 'fail',
            message: `Gagal meng-Update Users, Masukkan nama Lengkap anda`
        })
        response.code(400)
        return response
    };

    if (!data[0]) {
        throw Boom.badRequest('Invalid Token')
    }
    //if Success
    const [metadata] = await sequelize.query('UPDATE users SET namaLengkap = ?, updatedAt = ? WHERE id = ? AND signature = ?', {
        replacements: [namaLengkap, updatedAt, decode.id, decode.signature]
    })

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil Di Update',
        metadata: metadata
    });
    response.code(200);
    return response;
};

const updatePassword = async (request, h) => {
    const { password, newPassword, confirmPassword } = request.payload;
    const updatedAt = new Date().toISOString()
    //Decode Token to get Data
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);

    const [data] = await sequelize.query('SELECT * FROM users WHERE id = ? AND signature = ?', {
        replacements: [decode.id, decode.signature]
    });
    
    if (!data[0]) {
        throw Boom.badRequest('Invalid Token')
    }

    //validate Password with Schema
    const { error, value } = passwordScheme.validate(request.payload, { abortEarly: false })

    if (error) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, ${error.message}`
        })
        response.code(400)
        return response

    }

    //Validate Password with old Password
    const isValid = await bcrypt.compare(password, data[0].password)

    if (!isValid) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, Password yang anda masukkan salah`
        })
        response.code(400)
        return response
    }

    //validate if new password is same as old password
    if (newPassword === password) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, Password baru dan Password lama anda sama`
        })
        response.code(400)
        return response
    }

    //if success
    const hashPassword = await bcrypt.hash(newPassword, 10)

    const [metadata] = await sequelize.query('UPDATE users SET password = ?, updatedAt = ? WHERE id = ? AND signature = ? ', {
        replacements: [hashPassword, updatedAt, decode.id, decode.signature]
    })

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil Di Update',
        metadata: metadata
    });
    response.code(200);
    return response;

}

const userLogout = async (request, h) => {
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const signature = nanoid(6)

    const [data] = await sequelize.query('UPDATE users SET signature = ? WHERE id = ?', {
        replacements: [signature, decode.id]
    })

    if (data) {
        const response = h.response({
            status: 'success',
            message: 'Berhasil Logout, JWT token berhasil di revoke'
        })
        response.code(200);
        return response;
    }
}


module.exports = {
    getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout
}