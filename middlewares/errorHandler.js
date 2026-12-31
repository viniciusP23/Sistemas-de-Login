function errorHandler(err, req, res, next) {

    if (err.status === 400) {
        return res.status(400).json({ Error: "Requisição inválida." });
    } else if (err.status === 413) {
        return res.status(413).json({ Error: "O tamanho da requisição ultrapassou o limite permitido." });
    } else {
        console.error(err);
        return res.status(500).json({ Error: "Erro interno do servidor." });
    }
}

export default errorHandler;