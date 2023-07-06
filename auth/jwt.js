const jwt = require('jsonwebtoken')

const createToken = (data) => {
    const accessToken = jwt.sign(
        { id: data.id, username: data.username, email: data.email },
        "my-secret-key",
        { expiresIn: '1h' }
    );

    return accessToken;
}

const validateToken = (request, h) => {
    const { authorization } = request.headers;
    const token = authorization.split(' ')[1];
    try {
        const decode = jwt.verify(token, "my-secret-key")
        return decode;
    } catch (err) {
        return new Error(err);
    }
}

module.exports = {
    createToken, validateToken
}