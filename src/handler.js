const sequelize = require('../dbconfig/Db');
const { userSchema, passwordScheme } = require('../validation/userSchema.js');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createToken } = require('../auth/jwt');
require('dotenv').config({
    path: '.env'
});

const updatePassword = async (request, h) => {
    const { password, newPassword, confirmPassword } = request.payload;
    const updatedAt = new Date().toISOString()
    //Decode Token to get Data
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);

    const [data] = await sequelize.query('SELECT * FROM users WHERE id = ?', {
        replacements: [decode.id]
    });

    const { error, value } = passwordScheme.validate(request.payload, { abortEarly: false })

    if (error) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, ${error.message}`
        })
        response.code(400)
        return response

    }

    const isValid = await bcrypt.compare(password, data[0].password)

    if (!isValid) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, Password yang anda masukkan salah`
        })
        response.code(400)
        return response
    }

    if (newPassword === password) {
        const response = h.response({
            status: 'fail',
            message: `Gagal mengupdate Password, Password baru dan Password lama anda sama`
        })
        response.code(400)
        return response
    }

    const hashPassword = await bcrypt.hash(newPassword, 10)

    const [metadata] = await sequelize.query('UPDATE users SET password = ?, updatedAt = ? WHERE id = ?', {
        replacements: [hashPassword, updatedAt, decode.id]
    })

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil Di Update',
        metadata: metadata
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

    if (namaLengkap === '') {
        const response = h.response({
            status: 'fail',
            message: `Gagal meng-Update Users, Masukkan nama Lengkap anda`
        })
        response.code(400)
        return response
    };

    const [metadata] = await sequelize.query('UPDATE users SET namaLengkap = ?, updatedAt = ? WHERE id = ?', {
        replacements: [namaLengkap, updatedAt, decode.id]
    })

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil Di Update',
        metadata: metadata
    });
    response.code(200);
    return response;
};

const getUser = async (request, h) => {
    //Decode Token to get Data
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    const decode = jwt.verify(token, process.env.SECRET_KEY);

    const [data] = await sequelize.query('SELECT * FROM users WHERE id = ?', {
        replacements: [decode.id]
    });

    if (!data[0]) {
        const response = h.response({
            status: 'fail',
            message: 'data tidak ada, ID tidak ditemukan'
        });
        response.code(404);
        return response;
    };

    const response = h.response({
        status: 'success',
        messsage: 'data berhasil ditemukan',
        data: data
    });
    response.code(200);
    return response;
}

const userRegister = async (request, h) => {
    const { username, namaLengkap, email, password } = request.payload;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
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

    const [result, metadata] = await sequelize.query('INSERT INTO users (username, namaLengkap, email, password, createdAt, updatedAt) VALUES (?,?,?,?,?,?)',
        {
            replacements: [username, namaLengkap, email, hashPassword, createdAt, updatedAt],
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

    const accessToken = await createToken(data[0])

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

module.exports = {
    getUser, userRegister, userLogin, updateNamaLengkap, updatePassword
}