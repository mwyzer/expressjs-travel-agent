import { Router } from 'express';
import { ai, model, travelSystemInstruction } from '../ai.js';

const router = Router();

router.post('/generate-text', async (req, res) => {
    try {
        const { prompt } = req.body || {};

        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: 'Prompt is required'
            });
        }

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                systemInstruction: travelSystemInstruction
            }
        });

        res.json({
            success: true,
            prompt: prompt,
            text: response.text
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Failed to generate text',
            error: error.message
        });
    }
});

export default router;
