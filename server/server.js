const express = require('express');
const router = require('../routes/routes');
const sequelize = require('../dbconfig/Db');
require('dotenv').config({
    path: '.env'
});

const init = async () => {
    const app = express();

    app.use(express.json());

    app.use((req, res, next) => {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
        next();
      });
      
    app.use(router);

    await sequelize.authenticate()
        .then(() => {
            process.env.NODE_ENV === 'development'
                ? console.log('Successfully Connect to Dev Database')
                : console.log('Successfully Connect to test Database')
        })
        .catch((error) => { console.error('Failed to connect to the database:', error); })


    const port = process.env.EXPRESS_PORT;

    app.listen(port, () => {
        console.log(`Server started at http://localhost:${port}`);
    });

};

init();