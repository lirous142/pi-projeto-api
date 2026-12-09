import http from "http";
import dotenv from "dotenv";
import { route } from "./routes/routes.js";
 
dotenv.config();
 
const PORT = process.env.PORT || 3000;
 
const server = http.createServer(route);
 
server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
 