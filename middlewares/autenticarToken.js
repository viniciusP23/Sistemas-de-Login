import jwt from "jsonwebtoken";

function autenticarToken(req, res, next) {
    const authHeader = req.headers.authorization

    if (!authHeader) {
        return res.status(401).json({ Error: "Token não fornecido." });
    }

    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ Error: "Formato de token inválido." })
    }

    const token = authHeader.split(" ")[1]

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next();

    } catch (error) {
        return res.status(401).json({ Error: "token inválido ou expirado." });
    }
}

export default autenticarToken;