const Sequelize = require('sequelize');
const dotenv = require('dotenv');
dotenv.config({
    path: '.env'
})

const sequelize = new Sequelize( process.env.DATABASE, process.env.USER, process.env.PASSWORD, {
    host: process.env.HOST,
    port: process.env.PORT,
    dialect: 'mysql',
})

module.exports = sequelize