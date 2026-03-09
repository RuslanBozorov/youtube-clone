const token = window.localStorage.getItem("accessToken");

const socket = io("http://localhost:4545", {
    auth: {
        headers: token
    },
    transports: ["websocket"] // fixed transport to transports
});

const submitButton = document.getElementById("submitButton");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");

async function login(e) {
    if (e) e.preventDefault();
    const res = await axios.post("http://localhost:4545/api/login", {
        username: usernameInput.value,
        password: passwordInput.value
    });
    console.log(res);

    if (res.data.status == 201) {
        window.localStorage.setItem("accessToken", res.data.accessToken)
        window.localStorage.setItem("avatar", res.data.avatar)
        window.location = "/"

    }
}

submitButton.onclick = login