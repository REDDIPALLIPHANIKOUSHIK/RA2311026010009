const axios = require('axios');
const fs = require('fs');
const path = require('path');

const AUTH_TOKEN = fs.readFileSync(path.join(__dirname, '../token.txt'), 'utf8').trim();
const LOG_API = 'http://20.207.122.201/evaluation-service/logs';

async function Log(stack, level, pkg, message) {
    try {
        await axios.post(LOG_API, {
            stack: stack,
            level: level,
            package: pkg,
            message: message
        }, {
            headers: { Authorization: 'Bearer ' + AUTH_TOKEN }
        });
    } catch (err) {
        // Silent fail
    }
}

module.exports = { Log };