const jwt = require('jsonwebtoken')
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

const validateToken = async (req, res, next) => {
    try {
        const { authorization } = req.headers
        const token = authorization.split(' ')[1];
        const decode = jwt.verify(token, process.env.SECRET_KEY)
        next();
    } catch (err) {
        const response = res.json({
            status: 'fail',
            message: `Gagal Get Users, ${err.message}`
        })
        response.status(400)
        return response
    }
}

module.exports = {
    createToken, validateToken
}