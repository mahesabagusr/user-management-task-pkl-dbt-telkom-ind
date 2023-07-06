const sequelize = require('../dbconfig/Db');
const { userSchema } = require('../validation/userSchema.js');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const { createToken, validateToken } = require('../auth/jwt')

dotenv.config({
    path: '../.env'
})

const getAllUser = async (request, h) => {
    const [result, metadata] = await sequelize.query('SELECT * FROM users')
    const response = h.response({
        status: 'success',
        message: 'User berhasil ditampilkan',
        data: result,
    })
    response.code(200)
    return response
}

const userRegister = async (request, h) => {
    const { username, email, password } = request.payload;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    const { error, value } = userSchema.validate(request.payload, { abortEarly: false });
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

    if (error) {
        const response = h.response({
            status: 'fail',
            message: `Gagal menambahkan Users, ${error.message}`
        })
        response.code(400)
        return response
    }

    const [result, metadata] = await sequelize.query('INSERT INTO users (username, email, password, createdAt, updatedAt) VALUES (?,?,?,?,?)',
        {
            replacements: [username, email, hashPassword, createdAt, updatedAt],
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

    const accessToken = createToken(data)
    const response = h.response({
        status: 'success',
        messages: 'Login Berhasil',
        data: {
            id: data[0].id,
            username: data[0].username,
            email: data[0].email,
            jwt: accessToken,
        },

    })
    response.code(200)
    return response
}

module.exports = {
    getAllUser, userRegister, userLogin
}