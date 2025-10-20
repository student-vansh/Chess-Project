const express = require('express');
const app = express();
const path = require('path');

const socket =  require('socket.io');

const http = require("http");

const {Chess} = require("chess.js");

const { disconnect } = require('process');

const server = http.createServer(app);

const io = socket(server);


const chess = new Chess();                                                       

let players ={};
let CurrentPlayer = "W";

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


app.get("/",(req,res)=>{
    res.render("index.ejs");
})

io.on("connection",(uniquesocket)=>{
   console.log("Connected");


   // -----> ye hai backend to frontend to Bcakend reverse   <------ 
//    uniquesocket.on("churan",()=>{
//     io.emit("Churan all");   // -> Sbm=ko data bhejna ke liye io emit ka use krta hai 
//     // ab backend ne sbko kuch bheja hai vo kha receive hoga tlb frontend per
//    })

    // //  ye hai disconnect ke liye jab user ek disconnecte ho jata hai 
    //   uniquesocket.on("disconnect",()=>{
    //     console.log("The chran wast disconnected");
    //   })



    if(!players.white){
      players.white = uniquesocket.id;
      uniquesocket.emit("playerRole","w"); 
    } else if(!players.black){
        players.black = uniquesocket.id;
        uniquesocket.emit("playerRole","b");
    } else{
       uniquesocket.emit("spectatorRole");
    }

    uniquesocket.on("diconnect",()=>{
       if(uniquesocket.id === players.black){
        delete players.black;
       }
       else if(uniquesocket.id === players.black){
        delete players.white;
       }
    });

    uniquesocket.on("move",(move)=>{
      try{
        if(chess.turn() === 'w' && uniquesocket.id !== players.white) return;
        if(chess.turn() === 'b' && uniquesocket.id !== players.black) return;

        const result = chess.move(move);
        if(result){
          CurrentPlayer = chess.turn();
          io.emit("move",move);// backend se move ko bhej diya hai
          io.emit("broadState",chess.fen());   // FEN batata hai current stage of board
        } else {
          console.log("Something went wrong :",move);
          uniquesocket.emit("Something went wrong :",move);
        }

      }
      catch(err){
        console.log(err);
        uniquesocket.emit("Invalid move :",move);
      } 
    })
   
});

server.listen(8080,()=>{
    console.log("Server is ready");
    
});