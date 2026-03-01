import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import documentRoutes from './routes/documents';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

export { app };
