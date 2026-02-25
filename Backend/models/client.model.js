import mongoose, { Schema, model } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const clientSchema = new Schema({
    fullname: {
        firstname: {
            type: String,
            required: true,
            minlength: [3, "First name must be at least 3 letters"]
        },
        lastname: {
            type: String,
            minlength: [3, "Last name must be at least 3 letters"]
        }
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        minlength: [5, "Email must be at least 5 characters"]
    },

    phone: {
        type: String,
        required: true,
        unique: true,
        minlength: [10, "Phone number must be valid"]
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        default: "client",
        enum: ["client"]
    },

    address: {
        type: String
    },

   

    socketId: {
        type: String
    },

    isBlocked: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });


// 🔐 Generate JWT
clientSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { _id: this._id, role: this.role },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
    );
};

// 🔑 Compare password
clientSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// 🔒 Hash password
clientSchema.statics.hashPassword = async function (password) {
    return await bcrypt.hash(password, 10);
};

export const Client = model("Client", clientSchema);
