import mongoose from "mongoose";

export async function connectDb() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected");
  } catch (error) {
    const localHint = process.env.MONGO_URI.includes("127.0.0.1") || process.env.MONGO_URI.includes("localhost")
      ? "\nLocal MongoDB is not running. Start it with `docker compose up -d mongo`, install/start MongoDB locally, or use a MongoDB Atlas URI in backend/.env."
      : "\nCheck that your MongoDB URI is correct and reachable from this machine.";
    throw new Error(`MongoDB connection failed: ${error.message}${localHint}`);
  }
}
