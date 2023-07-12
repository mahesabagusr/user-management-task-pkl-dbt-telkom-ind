const Hapi = require('@hapi/hapi');
const routes = require('./routes')
const sequelize = require('../dbconfig/Db')
require('dotenv').config({
    path: '.env'
});

const init = async () => {
    const server = Hapi.server({
        host: process.env.HAPI_HOST,
        port: process.env.HAPI_PORT,
        routes: {
            cors: true
        }
    });

    await sequelize.authenticate()
    
    server.route(routes)

    await server.start()
    console.log(`server started at ${server.info.uri}`)
};

init();