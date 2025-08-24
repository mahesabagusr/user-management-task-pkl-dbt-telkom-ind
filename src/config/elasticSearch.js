const { Client } = require('@elastic/elasticsearch')
require('dotenv').config({
    path: '.env'
});

const client = new Client({
    node: `https://${process.env.ELASTIC_USER}:${process.env.ELASTIC_PASS}@localhost:9200`
})

module.exports = { client }