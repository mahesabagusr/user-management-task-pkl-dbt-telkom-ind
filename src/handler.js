const sequelize = require('../dbconfig/Db')
const { userSchema } = require('../validation/userSchema.js')
const bcrypt = require('bcrypt')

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

    const [result, metadata] = await sequelize.query(`INSERT INTO users (username, email, password, createdAt, updatedAt) VALUES ('${username}', '${email}', '${hashPassword}', '${createdAt}', '${updatedAt}') `);

    if (error){
        const response = h.response({
            status: 'fail',
            message: `Gagal menambahkan Users, ${error.message}`
        })
        response.code(400)
        return response
    }

    const response = h.response({
        status: 'success',
        message: 'Register berhasil',
        metadata: metadata,
    })
    response.code(200)
    return response
}


module.exports = {
    getAllUser, userRegister
}