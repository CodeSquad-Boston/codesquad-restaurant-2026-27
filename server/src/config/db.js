import 'dotenv/config';
import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env.');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`🗄️  MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}
