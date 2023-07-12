const { getUser, userRegister, userLogin, updateNamaLengkap, updatePassword } = require('./handler')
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
            pre: [{ method: validateToken }]
        }
    },
    {
        method: 'PUT',
        path: '/changeFullname',
        handler: updateNamaLengkap || updatePassword,
        config: {
            pre: [{ method: validateToken }]
        }
    },
    {
        method: 'PUT',
        path: '/changePassword',
        handler: updatePassword,
        config: {
            pre: [{ method: validateToken }]
        }
    }
];

module.exports = routes;