const Hapi = require('@hapi/hapi');
const routes = require('./routes')
const sequelize = require('../dbconfig/Db')


const init = async () => {
    const server = Hapi.server({
        host: 'localhost',
        port: 9000,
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