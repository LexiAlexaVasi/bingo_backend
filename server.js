const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const users = require("./users");

const app = express();
app.use(cors());
app.use(express.json());

// 👇 server HTTP necesar pentru socket.io
const server = http.createServer(app);

// 👇 Socket.IO
const io = new Server(server, {
    cors: { origin: "*" }
});

// 🔥 STARE GLOBALĂ BINGO 4x4
let bingo4x4State = Array(16).fill(false);

io.on("connection", (socket) => {
    console.log("🟢 Client conectat");

    // trimitem starea curentă
    socket.emit("boardState", bingo4x4State);

    // toggle cell
    socket.on("toggleCell", (index) => {
        bingo4x4State[index] = !bingo4x4State[index];

        // broadcast la toți
        io.emit("boardState", bingo4x4State);
    });

    // reset board
    socket.on("resetBoard", () => {
        bingo4x4State = Array(16).fill(false);
        io.emit("boardState", bingo4x4State);
    });
});

// 🔐 LOGIN (codul tău – neschimbat)
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: "User sau parolă greșită" });
    }

    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) {
        return res.status(401).json({ message: "User sau parolă greșită" });
    }

    res.json({ success: true, user: user.username });
});

// 👇 IMPORTANT pentru Render
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("✅ Server pornit pe portul", PORT);
});

/*
const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const users = require("./users");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: "User sau parolă greșită" });
    }

    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) {
        return res.status(401).json({ message: "User sau parolă greșită" });
    }

    res.json({ success: true, user: user.username });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server pornit pe portul", PORT);
});
*/