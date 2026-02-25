import mongoose from "mongoose";

const db = async () => {
  try {
    const connect = await mongoose.connect(process.env.DB_CONNECT);
    console.log("MongoDB connected:", connect.connection.host);
  } catch (error) {
    console.log("DB connection error:", error.message);
    process.exit(1);
  }
};

export default db;
