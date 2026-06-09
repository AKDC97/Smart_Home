import express from 'express';
import cors from 'cors';
import propertyRoutes from './routes/propertyRoutes.js';
import { connectMongoDb } from './config/mongodb.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check & root route
app.get('/', (req, res) => {
    res.json({ message: 'Smart Home API is running', version: '1.0.0' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/properties', propertyRoutes);

const startServer = async () => {
    try {
        await connectMongoDb(); 
        
        app.listen(PORT, () => {
            console.log(`🚀 Smart Home API running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
};

startServer();