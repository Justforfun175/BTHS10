const express = require('express');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static('public'));

const users = {};

io.on('connection', (socket) => {
  console.log('User connected');

  // Đăng nhập
  socket.on('new user', (username) => {

    // Kiểm tra username trùng
    if (users[username]) {
      socket.emit('login error', 'Tên đã tồn tại!');
      return;
    }

    socket.username = username;
    users[username] = socket;

    // Cập nhật danh sách online
    io.emit('user list', Object.keys(users));

    // Thông báo hệ thống
    io.emit('system message', `${username} đã tham gia chat`);

    console.log(`${username} joined`);
  });

  // Chat riêng
  socket.on('private message', (data) => {
    const { sender, receiver, message, time } = data;

    // Gửi cho người nhận
    if (users[receiver]) {
      users[receiver].emit('new message', {
        sender,
        receiver,
        message,
        time
      });
    }

    // Gửi lại cho chính người gửi
    socket.emit('new message', {
      sender,
      receiver,
      message,
      time,
      self: true
    });
  });

  // Ngắt kết nối
  socket.on('disconnect', () => {

    if (socket.username) {

      console.log(`${socket.username} disconnected`);

      // Xóa user
      delete users[socket.username];

      // Update danh sách online
      io.emit('user list', Object.keys(users));

      // Thông báo hệ thống
      io.emit(
        'system message',
        `${socket.username} đã rời khỏi chat`
      );
    }
  });
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});