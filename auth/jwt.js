const jwt = require('jsonwebtoken')

const createToken = (data) => {
    const accessToken = jwt.sign(
        { id: data.id, username: data.username, email: data.email },
        "my-secret-key",
        { expiresIn: '1h' }
    );

    return accessToken;
}

const validateToken = (token) => {

    try {
        const validToken = jwt.verify(token, "my-secret-key")
        return validToken
    } catch (err) {
        return null;
    }
}

module.exports = {
    createToken, validateToken
}