import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import cors from "cors";
import conectarBanco from "./db.js";
import dotenv from "dotenv";

import usuariosRoutes from "./routes/usuariosRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import perfilRoutes from "./routes/perfilRoutes.js";
import errorHandler from "./middlewares/errorHandler.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET não configurado.");
}

mongoose.set("sanitizeFilter", true);

const app = express();
app.use(express.json({
    limit: "10kb"
}));

app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

app.use(helmet());

app.use("/usuarios", usuariosRoutes);
app.use("/auth", authRoutes);
app.use("/perfil", perfilRoutes);

app.use(errorHandler);



async function conectarServer() {
    try {
        await conectarBanco();
        app.listen(3000, () => console.log("Servidor Conectado..."));
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
}

conectarServer();