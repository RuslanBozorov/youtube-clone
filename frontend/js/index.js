const token = window.localStorage.getItem("accessToken")


if (!token) {
  window.location = "/register"
}

axios.defaults.headers.common["Authorization"] = `Bearer ${token}`

const socket = io("http://localhost:4545", {
  auth: {
    headers: token
  },
  transports: ["websocket"]
})

let lastUserId

socket.on("connect", () => {
  console.log("front ulandi", socket.id);
})
const navbarList = document.querySelector(".navbar-list");
const iframesList = document.querySelector(".iframes-list");
const inputSearch = document.querySelector("#inputSearch");
const form = document.querySelector(".search-box");
const micBtn = document.querySelector(".micBtn")
const userId = document.querySelector(".data-id");
const list = document.querySelector("#list");
const chatBody = document.querySelector(".chat-body")
const chatHeader = document.querySelector(".chat-header")
const chatInput = document.getElementById("chatInput");
const mediaInput = document.getElementById("mediaInput");
const avatar = window.localStorage.getItem("avatar");

list.innerHTML += `
  <img class="avatar-img" src="http://localhost:4545/file/${avatar ? avatar : "avatar.jpg"
  }"  alt="avatar-img" width="32px" height="32px">
  `;
const date = new Date();
async function getUsers() {
  let myId;
  try {
    myId = JSON.parse(atob(token.split('.')[1])).id;
  } catch (e) { }

  let users = await axios.get("http://localhost:4545/api/users");
  users = users.data.data;
  for (const user of users) {
    if (user.id == myId) continue;
    navbarList.innerHTML += `<li onclick="clickUser(${user.id}, '${user.username}', '${user.avatar}')" class="channel" data-id="${user.id}">
      <a href="#">
        <img src="http://localhost:4545/file/${user.avatar}" alt="channel-icon" width="30" height="30">
        <span>${user.username}</span>
      </a>
    </li> `;
  }
}

let search = "";
function voice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new SpeechRecognition();
  recognition.start();
  recognition.lang = "uz-UZ";

  recognition.onresult = (e) => {
    search = e.results[0][0].transcript;
    inputSearch.value = search;
    getAllFiles();
  };
}

inputSearch.onkeydown = (e) => {
  if (e.keyCode === 13) {
    e.preventDefault()
    iframesList.innerHTML = ""
    search = inputSearch.value;
    getAllFiles();
  }
};

async function getAllFiles() {
  try {
    iframesList.innerHTML = "";
    let files = await axios.get(
      `http://localhost:4545/api/files/all?${search ? "title=" + search : ""}`
    );

    files = files.data.files;
    files.forEach((f) => {
      const year = new Date(f.created_at).getFullYear();
      const month = String(new Date(f.created_at).getMonth() + 1).padStart(2, "0");
      const day = String(new Date(f.created_at).getDate()).padStart(2, "0");
      const hour = new Date(f.created_at).getHours();
      const minut = String(new Date(f.created_at).getMinutes()).padStart(2, "0");

      iframesList.innerHTML += `<li class="iframe">
        <video src="http://localhost:4545/file/${f.file_name}" controls=""></video>
                <div class="iframe-footer">
                    <img src="http://localhost:4545/file/${f.users.avatar}" alt="channel-icon">
                            <div class="iframe-footer-text">
                                <h2 class="channel-name">${f.users.name}</h2>
                                <h3 class="iframe-title">${f.title}</h3>
                                <time class="uploaded-time">${year}/${month}/${day} | ${hour}:${minut}</time>
                                 <a class="download" href="http://localhost:4545/file/${f.file_name}">
                                    <span>${f.size}MB</span>
                                    <img src="./img/download.png">
                                </a>
                            </div>                  
                        </div>
                  </li>`;
    });
  } catch (error) {
    console.log("Xatolik", error);
  }
}

async function getUserId(id) {
  clear();
  try {
    const res = await axios.get(`http://localhost:4545/api/files/${+id}`);
    const files = res.data?.files || [];
    files.forEach((f) => {
      const year = new Date(f.created_at).getFullYear();
      const month = String(new Date(f.created_at).getMonth() + 1).padStart(2, "0");
      const day = String(new Date(f.created_at).getDate()).padStart(2, "0");
      const hour = new Date(f.created_at).getHours();
      const minut = String(new Date(f.created_at).getMinutes()).padStart(2, "0");

      iframesList.innerHTML += `<li class="iframe">
          <video src="http://localhost:4545/file/${f.file_name}" controls=""></video>
                  <div class="iframe-footer">
                      <img src="http://localhost:4545/file/${f.users.avatar}" alt="channel-icon">
                              <div class="iframe-footer-text">
                                  <h2 class="channel-name">${f.users.name}</h2>
                                  <h3 class="iframe-title">${f.title}</h3>
                                  <time class="uploaded-time">${year}/${month}/${day} | ${hour}:${minut}</time>
                                  <a class="download" href="http://localhost:4545/api/file/download/${f.file_name}">
                                      <span>${f.size}MB</span>
                                      <img src="./img/download.png">
                                  </a>
                              </div>                  
                          </div>
                    </li>`;
    });
  } catch (err) {

    iframesList.innerHTML = `<h1 class="not_videos">Video not found</h1>`
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  getAllFiles();
});

navbarList.addEventListener("click", (e) => {
  const channel = e.target.closest(".channel");
  if (!channel) return;
  const id = channel.dataset.id;
  if (id) getUserId(id);
});

micBtn.addEventListener("click", () => {
  voice()
})

function clear() {
  iframesList.innerHTML = "";
}

function scrollToBottom() {
  chatBody.scrollTop = chatBody.scrollHeight;
}

async function clickUser(user_id_to, username, avatar) {
  chatHeader.innerHTML = `
 <img id="chatUserAvatar" src="http://localhost:4545/file/${avatar}"> 
  <span id="chatUserName">${username}</span> `;

  lastUserId = user_id_to;
  chatBody.innerHTML = ""; // Clear old messages

  let myId;
  try {
    myId = JSON.parse(atob(token.split('.')[1])).id;
  } catch (e) { }

  let response = await axios.get("http://localhost:4545/api/message/" + user_id_to, {
    headers: {
      "Authorization": "Bearer " + token
    }
  });
  const messages = response.data.message;

  for (const message of messages) {
    const isMe = message.user_to_from == myId;
    const _class = isMe ? "me" : "other";

    const type = (message.message_type || "text/plain").split("/")[0];
    let content = "";

    if (type === "image") {
      content = `<img width="300" src="http://localhost:4545/file/${message.message}?media=true" />`;
      chatBody.insertAdjacentHTML("beforeend", `<div class="message ${_class}">${content}</div>`);
    } else if (type === "video") {
      content = `<video controls width="300"><source src="http://localhost:4545/file/${message.message}?media=true" type="${message.message_type || 'video/mp4'}" /></video>`;
      chatBody.insertAdjacentHTML("beforeend", `<div class="message ${_class}">${content}</div>`);
    } else {
      const div = document.createElement("div");
      div.className = `message ${_class}`;
      div.textContent = message.message;
      chatBody.appendChild(div);
    }
  }

  scrollToBottom();
}

function scrollToBottom() {
  chatBody.scrollTop = chatBody.scrollHeight;
}

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

async function sendMessage() {
  try {
    if (!lastUserId) return alert("Avval foydalanuvchini tanlang!");

    // MEDIA yuborish
    if (mediaInput.files && mediaInput.files.length) {
      const file = mediaInput.files[0];

      const formdata = new FormData();
      formdata.append("file", file);

      const res = await axios.post(
        "http://localhost:4545/api/message/" + lastUserId,
        formdata,
        { headers: { Authorization: "Bearer " + token } }
      );

      if (res.status === 201) {
        const type = file.type.split("/")[0];
        const tempUrl = URL.createObjectURL(file);
        let content = "";
        if (type === "image") {
          content = `<img width="300" src="${tempUrl}" />`;
        } else if (type === "video") {
          content = `<video controls width="300"><source src="${tempUrl}" type="${file.type}"/></video>`;
        }

        if (content) {
          chatBody.insertAdjacentHTML("beforeend", `<div class="message me">${content}</div>`);
        }
      }

      chatInput.value = "";
      mediaInput.value = "";
      scrollToBottom();
      return;
    }

    // TEXT yuborish
    const text = (chatInput.value || "").trim();
    if (!text) return;

    const formdata = new FormData();
    formdata.append("text", text);

    const res = await axios.post(
      "http://localhost:4545/api/message/" + lastUserId,
      formdata,
      { headers: { Authorization: "Bearer " + token } }
    );

    if (res.status === 201) {
      const div = document.createElement("div");
      div.className = "message me";
      div.textContent = text;

      chatBody.appendChild(div);
      chatInput.value = "";
      scrollToBottom();
    }
  } catch (err) {
    console.error(err);
    alert("Xabar yuborishda xatolik bo'ldi!");
  }
}
getUsers();
getAllFiles();

socket.on("send_message", (msg, mimetype) => {
  const type = (mimetype || "").split("/")[0];

  // IMAGE
  if (type === "image") {
    chatBody.insertAdjacentHTML(
      "beforeend",
      `
      <div class="message other">
        <img width="300" src="http://localhost:4545/file/${msg}?media=true" />
      </div>
      `
    );
  }
  // VIDEO
  else if (type === "video") {
    chatBody.insertAdjacentHTML(
      "beforeend",
      `
      <div class="message other">
        <video controls width="300">
          <source src="http://localhost:4545/file/${msg}?media=true" type="${mimetype || "video/mp4"}" />
        </video>
      </div>
      `
    );
  }
  // TEXT
  else {
    const div = document.createElement("div");
    div.className = "message other";
    div.textContent = msg; // XSS safe
    chatBody.appendChild(div);
  }

  // hamma holatda scroll
  scrollToBottom();
});