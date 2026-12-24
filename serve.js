const http = require('http'), fs = require('fs'), path = require('path');
const team = require('./team.js');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' };
http.createServer((req, res) => {
    if (req.url.split('?')[0] === '/team.json') {
        return team().then((members) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ members })));
    }
    if (/^\/(serve|team)\.js/i.test(req.url)) return res.writeHead(404).end();
    let file = path.join(__dirname, path.normalize(req.url.split('?')[0]));
    if (!file.startsWith(__dirname + path.sep) && file !== __dirname) return res.writeHead(403).end();
    if (!path.extname(file)) file = path.join(__dirname, 'index.html');
    fs.readFile(file, (err, data) => {
        if (err) return res.writeHead(404).end();
        res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(data);
    });
}).listen(8766, '127.0.0.1', () => console.log('http://localhost:8766'));
