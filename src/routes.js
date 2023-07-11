const { getUser, userRegister, userLogin, updateUser } = require('./handler')
const { validateToken } = require('../auth/jwt')

const routes = [
    {
        method: 'POST',
        path: '/login',
        handler: userLogin
    },
    {
        method: 'POST',
        path: '/users',
        handler: userRegister
    },
    {
        method: 'GET',
        path: '/users',
        handler: getUser,
        config: {
            pre: [{ method: validateToken } ]
        }
    },
    {
        method: 'PUT',
        path: '/users',
        handler: updateUser,
        config: {
            pre: [{ method: validateToken } ]
        }
    }
];

module.exports = routes;