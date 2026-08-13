import { Router } from 'express';
import { Type } from '@google/genai';
import { ai, model, travelSystemInstruction } from '../ai.js';
import { getDestinationPhoto } from '../services/destinationPhoto.js';

const router = Router();

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        destination: { type: Type.STRING },
        summary: { type: Type.STRING },
        estimatedTotalCostUsd: { type: Type.NUMBER },
        days: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    activities: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                    estimatedCostUsd: { type: Type.NUMBER }
                },
                required: ['day', 'title', 'activities']
            }
        }
    },
    required: ['destination', 'summary', 'days']
};

router.post('/plan-trip', async (req, res) => {
    try {
        const { destination, days, budget, interests, persona } = req.body || {};

        if (!destination || !days) {
            return res.status(400).json({
                success: false,
                message: 'destination and days are required'
            });
        }

        const prompt = [
            `Plan a ${days}-day trip to ${destination}.`,
            budget ? `Budget: approximately $${budget} total.` : null,
            interests ? `Traveler interests: ${interests}.` : null,
            persona ? `Traveler persona: ${persona}. Tailor the pacing, activity types, and tone of suggestions to this persona.` : null
        ].filter(Boolean).join(' ');

        const [response, photo] = await Promise.all([
            ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    systemInstruction: travelSystemInstruction,
                    responseMimeType: 'application/json',
                    responseSchema: itinerarySchema
                }
            }),
            getDestinationPhoto(destination)
        ]);

        const itinerary = JSON.parse(response.text);
        itinerary.photo = photo;

        res.json({
            success: true,
            itinerary
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Failed to plan trip',
            error: error.message
        });
    }
});

export default router;
