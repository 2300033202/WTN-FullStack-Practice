// Exercise 4 & 6: Basic Node.js HTTP server returning student JSON + FS/Buffer example
const http = require('node:http');

const students = [
  { id: 1, name: 'Aarav Reddy', department: 'CSE', marks: 91 },
  { id: 2, name: 'Divya Sharma', department: 'ECE', marks: 88 },
];

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  if (req.url === '/students') {
    res.end(JSON.stringify(students));
    return;
  }
  res.end(JSON.stringify({ message: 'Node.js Student API — try GET /students', bufferDemo: Buffer.from('WIPRO').toString('hex') }));
});

server.listen(4001, () => {
  console.log('Node.js server running at http://localhost:4001/students');
});
