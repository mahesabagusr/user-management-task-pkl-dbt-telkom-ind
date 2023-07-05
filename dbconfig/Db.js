const Sequelize = require('sequelize');

const sequelize = new Sequelize('db_user', 'root', '', {
    host: 'localhost',
    port: 3306,
    dialect: 'mysql',
})

module.exports = sequelize