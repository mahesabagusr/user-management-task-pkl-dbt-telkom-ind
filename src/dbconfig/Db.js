const Sequelize = require('sequelize');
require('dotenv').config({
    path: '.env'
});

const sequelize = new Sequelize(
    (process.env.NODE_ENV === 'test') ? process.env.MYSQL_TEST : process.env.MYSQL_DEV,
    process.env.USER,
    process.env.PASSWORD, {
    host: process.env.HOST,
    port: process.env.PORT,
    dialect: 'mysql',
    logging: false
})

module.exports = sequelize