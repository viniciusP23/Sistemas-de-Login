import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { rateLimit } from "express-rate-limit";

const router = express.Router();

// Limite de tentativas em Login
const limiteLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: "Muitas tentativas de login. Tente novamente mais tarde."
});

// Login do Usuário
router.post("/login", limiteLogin, async (req, res) => {
    try {
        const user = req.body

        if (!user || typeof user !== "object" || Array.isArray(user)) {
            return res.status(400).json({ Error: "O corpo da requisição deve ser um objeto JSON válido." });
        }

        if (!user.email || typeof user.email !== "string" || user.email.trim() === "") {
            return res.status(400).json({ Error: "Preencha os campos." })
        }

        if (!user.senha || typeof user.senha !== "string" || user.senha.trim() === "") {
            return res.status(400).json({ Error: "Preencha os campos." })
        }

        const emailNormalizado = user.email.trim().toLowerCase()

        const buscarUsuario = await User.findOne({ email: emailNormalizado });

        if (!buscarUsuario) {
            return res.status(401).json({ Error: "Email e/ou Senha incorretos" });
        }

        const senhaCorreta = await bcrypt.compare(
            user.senha,
            buscarUsuario.senha
        )

        if (!senhaCorreta) {
            return res.status(401).json({ Error: "Email e/ou Senha incorretos" });
        }

        const token = jwt.sign(
            { id: buscarUsuario._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({
            message: "Login realizado com sucesso!.",
            token
        });

    } catch (error) {
        console.error(error)
        res.status(500).json({ Error: "Erro interno do servidor." });
    }
});

export default router;