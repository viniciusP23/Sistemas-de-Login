import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config();
const mongoURI = process.env.MONGO_URI

if(!mongoURI) {
    throw new Error("Erro ao iniciar.");
}
console.log("MONGO_URI carregada!");

async function conectarBanco() {
    try {
        await mongoose.connect(mongoURI)
        console.log("MongoDB conectado com sucesso!")
    }catch(error) {
        console.error(error)
        throw error
    }
}

export default conectarBanco