const axios = require('axios');
const fs = require('fs');
const path = require('path');

const AUTH_TOKEN = fs.readFileSync(path.join(__dirname, '../token.txt'), 'utf8').trim();
const API = 'http://20.207.122.201/evaluation-service/notifications';

function getWeight(type) {
    if (type === 'Placement') return 3;
    if (type === 'Result') return 2;
    return 1;
}

function getScore(n) {
    return getWeight(n.Type) * 1e12 + new Date(n.Timestamp).getTime();
}

async function fetchAll() {
    let all = [];
    let page = 1;
    while (true) {
        try {
            const res = await axios.get(API, {
                headers: { Authorization: 'Bearer ' + AUTH_TOKEN },
                params: { limit: 10, page: page }
            });
            const data = res.data.notifications || [];
            if (data.length === 0) break;
            all = all.concat(data);
            console.log('Page ' + page + ': fetched ' + data.length + ' notifications');
            page++;
        } catch (err) {
            console.log('Error at page ' + page + ':', err.response ? JSON.stringify(err.response.data) : err.message);
            break;
        }
    }
    console.log('Total fetched:', all.length);
    return all;
}

async function getTopN(n) {
    n = n || 10;
    const all = await fetchAll();
    if (!all.length) { console.log('No data'); return []; }
    return all.sort((a, b) => getScore(b) - getScore(a)).slice(0, n);
}

(async () => {
    const top = await getTopN(10);
    console.log('\n===== TOP 10 PRIORITY NOTIFICATIONS =====\n');
    top.forEach((n, i) => {
        console.log((i + 1) + '. [' + n.Type + '] ' + n.Message + ' - ' + n.Timestamp);
    });
})();