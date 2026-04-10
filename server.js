const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from public directory
app.use(express.static('public'));

// Mock student data
const students = [
  { id: '001', name: 'Alice Johnson', status: 'out', lastScan: null },
  { id: '002', name: 'Bob Smith', status: 'out', lastScan: null },
  { id: '003', name: 'Charlie Brown', status: 'out', lastScan: null },
  { id: '004', name: 'Diana Prince', status: 'out', lastScan: null },
  { id: '005', name: 'Eve Adams', status: 'out', lastScan: null }
];

// Simulate RFID scans
setInterval(() => {
  const student = students[Math.floor(Math.random() * students.length)];
  const action = Math.random() > 0.5 ? 'enter' : 'exit';
  const gate = ['Gate A', 'Gate B', 'Gate C'][Math.floor(Math.random() * 3)];
  const timestamp = new Date().toLocaleString();

  // Update student status
  if (action === 'enter') {
    student.status = 'in';
  } else {
    student.status = 'out';
  }
  student.lastScan = timestamp;

  // Emit alert to all connected clients
  io.emit('rfid-scan', {
    studentId: student.id,
    studentName: student.name,
    action: action,
    gate: gate,
    timestamp: timestamp,
    alert: `Student ${student.name} ${action}ed through ${gate}`
  });

  // Also emit updated student list
  io.emit('update-students', students);
}, 3000); // Every 3 seconds

// Initial emit of student data
io.on('connection', (socket) => {
  socket.emit('update-students', students);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});