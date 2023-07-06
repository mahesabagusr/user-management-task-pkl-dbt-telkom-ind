const { getAllUser, userRegister, userLogin } = require('./handler')

const routes = [
    {
        method: 'GET',
        path: '/users',
        handler: getAllUser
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