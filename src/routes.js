const { getAllUser, userRegister, userLogin } = require('./handler')
const { validateToken } = require('../auth/jwt')

const routes = [
    {
        method: 'GET',
        path: '/users',
        handler: getAllUser,
        config: {
            pre: [{ method: validateToken }]
        }
    },
    {
        method: 'POST',
        path: '/login',
        handler: userLogin
    },
    {
        method: 'POST',
        path: '/users',
        handler: userRegister
    }
];

module.exports = routes;