/*
Copyright (c) 2017, ZOHO CORPORATION
License: MIT
*/
var fs = require('fs');
var path = require('path');
var express = require('express');
var errorHandler = require('errorhandler');
var morgan = require('morgan');
var https = require('https');
var chalk = require('chalk');

process.env.PWD = process.env.PWD || process.cwd();

var expressApp = express();
var port = Number(process.env.PORT) || 5000;
var appDir = path.join(process.env.PWD, 'app');
var manifestPath = path.join(process.env.PWD, 'plugin-manifest.json');

expressApp.set('port', port);
expressApp.use(morgan('dev'));
expressApp.use(express.json());
expressApp.use(express.urlencoded({ extended: false }));

expressApp.use('/', function (req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

expressApp.get('/plugin-manifest.json', function (req, res) {
  res.sendFile(manifestPath);
});

expressApp.use('/app', express.static(appDir, {
  index: 'widget.html',
  setHeaders: function (res) {
    res.setHeader('Cache-Control', 'no-store');
  }
}));

if (process.env.NODE_ENV !== 'production') {
  expressApp.use(errorHandler());
}

expressApp.get('/', function (req, res) {
  res.redirect('/app/widget.html');
});

var options = {
  key: fs.readFileSync('./key.pem'),
  cert: fs.readFileSync('./cert.pem')
};

https.createServer(options, expressApp).listen(port, function () {
  console.log(chalk.green('Zet running at ht' + 'tps://127.0.0.1:' + port));
  console.log(chalk.bold.cyan("Note: Please enable the host (https://127.0.0.1:"+port+") in a new tab and authorize the connection by clicking Advanced->Proceed to 127.0.0.1 (unsafe)."));
}).on('error', function (err) {
  if (err.code === 'EADDRINUSE') {
    console.log(chalk.bold.red(port + " port is already in use"));
  }
});
