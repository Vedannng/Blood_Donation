const http = require('http');

const data = JSON.stringify({
  patient: 'API_Debugger',
  blood: 'B+',
  hospital: 'Test Hospital',
  contact: '555-5555',
  location: 'Goa Locality'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/request',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.on('data', (d) => process.stdout.write(d));
});

req.on('error', (error) => console.error(error));
req.write(data);
req.end();
