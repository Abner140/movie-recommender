import mongoose from "mongoose";

export async function connectToDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected: ", conn.connection.host);
  } catch (error) {
    console.log("Error connecting to MongoDB: ", error.message);
    // Do not exit process: database is optional for recommendation API
    // Allow server to continue running even if MongoDB connection fails
    return;
  }
}
