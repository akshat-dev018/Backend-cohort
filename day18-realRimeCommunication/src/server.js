import app from "./app/app.js"
import {createServer} from "node:http"
import {Server} from "socket.io"

const httpServer = createServer(app);

const io = new Server(httpServer);

io.on("connection",(socket)=>{
    console.log("A user Connected");

    socket.on("disconnected",()=>{
        console.log("A user is disconnected");
    })
});

// io => whole server
// socket => single user
httpServer.listen(3000,()=>{
    console.log("server is running on port 3000");
})