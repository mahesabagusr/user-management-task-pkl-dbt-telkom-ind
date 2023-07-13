const jwt = require('jsonwebtoken')
const Boom = require('@hapi/boom')
const sequelize = require('../dbconfig/Db')
require('dotenv').config({
    path: '.env'
});

const createToken = (data) => {
    const accessToken = jwt.sign(
        { id: data.id, signature: data.signature },
        process.env.SECRET_KEY,
        { expiresIn: '1h' }
    );

    return accessToken;
}

const validateToken = async (request, h) => {
    const { authorization } = request.headers
    const token = authorization.split(' ')[1];

    try {
        const decode = await jwt.verify(token, process.env.SECRET_KEY)
        return decode;
    } catch (e) {
        throw Boom.badRequest('Invalid token');
    }
}

module.exports = {
    createToken, validateToken
}