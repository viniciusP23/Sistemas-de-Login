import express from "express";
import User from "../models/User.js";
import autenticarToken from "../middlewares/autenticarToken.js";
import { rateLimit } from "express-rate-limit";

const router = express.Router();

const limiteConsultas = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: "Limite de consultas esgotado, Tente novamente mais tarde."
});

router.get("/", autenticarToken, limiteConsultas, async (req, res) => {
    const id = req.user.id

    const usuario = await User.findById(id).select("-senha");

    if (!usuario) {
        return res.status(404).json({
            Error: "Usuário não encontrado."
        });
    }

    res.status(200).json({
        message: "Acesso autorizado!",
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email,
        idade: usuario.idade
    });
});


export default router;