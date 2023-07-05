const { getAllUser, userRegister } = require('./handler')

const routes = [
    {
        method: 'GET',
        path: '/users',
        handler: getAllUser
    },
    {
        method: 'POST',
        path: '/users',
        handler: userRegister
    }
];

module.exports = routes;