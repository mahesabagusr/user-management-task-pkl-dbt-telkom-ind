const Sequelize = require('sequelize');
require('dotenv').config({
    path: '.env'
});

const sequelize = new Sequelize(process.env.MYSQL, process.env.USER, process.env.PASSWORD, {
    host: process.env.HOST,
    port: process.env.PORT,
    dialect: 'mysql',
})

module.exports = sequelize