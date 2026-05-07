const socket = io();

let username = '';
let currentReceiver = '';

const userList = document.getElementById('userList');
const messages = document.getElementById('messages');
const chatWith = document.getElementById('chatWith');


// JOIN CHAT
document.getElementById('joinBtn').onclick = () => {

  username = document
    .getElementById('username')
    .value
    .trim();

  if (username) {

    socket.emit('new user', username);

  }
};


// LOGIN ERROR
socket.on('login error', (msg) => {

  document.getElementById('loginError').textContent = msg;

});


// LOGIN SUCCESS
socket.on('user list', (list) => {

  // Nếu login thành công
  if (
    document.getElementById('login').style.display !== 'none'
  ) {

    document.getElementById('login').style.display = 'none';

    document.getElementById('chat')
      .classList.remove('hidden');
  }

  userList.innerHTML = '';

  list.forEach((user) => {

    if (user !== username) {

      const li = document.createElement('li');

      li.textContent = user;

      li.onclick = () => {

        currentReceiver = user;

        chatWith.textContent = user;

        // Highlight user
        document
          .querySelectorAll('#userList li')
          .forEach(item => item.classList.remove('active'));

        li.classList.add('active');
      };

      userList.appendChild(li);
    }
  });
});


// SEND MESSAGE
document.getElementById('sendBtn').onclick = () => {

  const message = document
    .getElementById('message')
    .value
    .trim();

  if (!currentReceiver) {

    alert('Hãy chọn user để chat!');
    return;
  }

  if (message) {

    const time = new Date().toLocaleTimeString();

    socket.emit('private message', {
      sender: username,
      receiver: currentReceiver,
      message,
      time
    });

    document.getElementById('message').value = '';
  }
};


// RECEIVE MESSAGE
socket.on('new message', (data) => {

  const type = data.self ? 'you' : 'other';

  if (data.self) {

    addMessage(
      `Bạn → ${data.receiver}: ${data.message} (${data.time})`,
      type
    );

  } else {

    addMessage(
      `${data.sender}: ${data.message} (${data.time})`,
      type
    );
  }
});


// SYSTEM MESSAGE
socket.on('system message', (msg) => {

  addMessage(`[HỆ THỐNG] ${msg}`, 'system');

});


// ADD MESSAGE
function addMessage(text, type) {

  const div = document.createElement('div');

  div.classList.add('message', type);

  div.textContent = text;

  messages.appendChild(div);

  messages.scrollTop = messages.scrollHeight;
}