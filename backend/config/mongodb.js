import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
dotenv.config();

let db;

export const connectMongoDb = async () => {
    if (db) return db;
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        db = client.db(process.env.MONGO_DB_NAME);
        console.log('✅ MongoDB connected.');
        return db;
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);
        process.exit(1);
    }
};

export const getMongoDb = () => {
    if (!db) {
        throw new Error('Database not initialized. Call connectMongoDb first.');
    }
    return db;
};