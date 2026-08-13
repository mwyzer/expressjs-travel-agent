import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import textRoutes from './routes/text.js';
import imageRoutes from './routes/image.js';
import audioRoutes from './routes/audio.js';
import documentRoutes from './routes/document.js';
import planTripRoutes from './routes/plan-trip.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'AI Server is running'
    });
});

app.use(textRoutes);
app.use(imageRoutes);
app.use(audioRoutes);
app.use(documentRoutes);
app.use(planTripRoutes);

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
