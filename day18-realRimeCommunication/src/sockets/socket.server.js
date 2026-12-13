import { Server } from "socket.io";

export default function initializeSocket(httpServer){

    const io = new Server(httpServer);

    io.on("connection",(socket)=>{
        console.log("A user is connected", socket.id);

        socket.on("disconnect",()=>{
        console.log("A user is diconnected",socket.id);
        })

        socket.on("elon",(msg)=>{
            console.log(msg);

            // io.emit("musk","hello from server via socket");
            // socket.emit("musk","hello from server via socket");
            socket.broadcast.emit("musk","hello from server via socket");
        })


    });

}

// on => event listen krna
// emit => event fire krna
// socket.emit => mein jisne event fire kra hoga ussi ke pass m event ko wapas se fire kara jayega
// io.emit => me dono client ko event fire kra jayega 
// socket.broadcast.emit => jis user ne event ko fire kra hai usko chordh ke baaki sbko event bhejoge