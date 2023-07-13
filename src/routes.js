const { getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout } = require('./handler')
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
        path: '/users/changeFullname',
        handler: updateNamaLengkap,
        config: {
            pre: [{ method: validateToken }]
        }
    },
    {
        method: 'PUT',
        path: '/users/changePassword',
        handler: updatePassword,
        config: {
            pre: [{ method: validateToken }]
        }
    },
    {
        method: 'PUT',
        path: '/users/logout',
        handler: userLogout,
        config: {
            pre: [{ method: validateToken }]
        }
    }
];

module.exports = routes;