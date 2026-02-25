import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const guardSchema = new Schema({
    fullname: {
        firstname: {
            type: String,
            required: true,
            minlength: [3, "First name must be at least 3 characters"]
        },
        lastname: {
            type: String,
            minlength: [3, "Last name must be at least 3 characters"]
        }
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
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
        default: "guard",
        enum: ["guard"]
    },

    status: {
        type: String,
        enum: ["active", "inactive", "busy"],
        default: "inactive"
    },

    address: {
        type: String
    },

    experience: {
        type: Number,
        min: [0, "Experience cannot be negative"]
    },


    documents: {
        idProof: {
            type: String // URL or filename
        },
        policeVerification: {
            type: Boolean,
            default: false
        }
    },

    availability: {
        from: {
            type: Date
        },
        to: {
            type: Date
        }
    },

    socketId: {
        type: String
    },

    rating: {
    average: {
        type: Number,
        default: 0
    },
    count: {
        type: Number,
        default: 0
    }
},

    isBlocked: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });


// 🔑 Compare password
guardSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// 🔐 Generate JWT
guardSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        { _id: this._id, role: this.role },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
    );
};

// 🔒 Hash password
guardSchema.statics.hashPassword = async function (password) {
    return await bcrypt.hash(password, 10);
};

export const Guard = model("Guard", guardSchema);
