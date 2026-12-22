import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        trim: true,
        maxLength: 100
    },
    email: {
        type: String,
        unique: true,
        required: true,
        trim: true,
        maxLength: 254,
        match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    },
    senha: {
        type: String,
        required: true,
    },
    idade: {
        type: Number,
        min: 0,
        max: 120
    }

},
    {
        timestamps: {
            createdAt: "criado_em",
            updatedAt: "atualizado_em"
        }
    }
);


const User = mongoose.model("User", userSchema);
export default User;