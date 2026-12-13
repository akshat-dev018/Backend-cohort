import app from "./app/app.js"
import {createServer} from "node:http"
import initializeSocket from "./sockets/socket.server.js";

const httpServer = createServer(app);

initializeSocket(httpServer);

// io => whole server
// socket => single user 
httpServer.listen(3000,()=>{
    console.log("server is running on port 3000");
})