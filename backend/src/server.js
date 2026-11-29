import express from "express";
import cors from 'cors';
import dotenv from "dotenv";
import { buildVehicleAnalytics } from './services/analyticsBuilder.js';
import { status } from "init";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/analytics', async (req, res) => {
    try {
        const analytics = await buildVehicleAnalytics();
        res.status(200).json(analytics)
    } catch (error) {
        console.error("Error Building vehicle analysis", error.message);
        res.status(502).json({
            error: 'Failed to retrieve or process vehicle telemetry data.',
            details: error.message,
        });
    }
});

app.listen(PORT, () => console.log(`Backend running on port: ${PORT}`));


if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`MoveAI Analytics Backend running on http://localhost:${PORT}`);
    });
}

export default app;