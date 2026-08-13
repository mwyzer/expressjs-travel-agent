import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { Type } from '@google/genai';
import { ai, model } from '../ai.js';
import { upload, outputsDir } from '../upload.js';

const router = Router();

const PERSONA_CODES = ['ADV', 'RLX', 'CUL', 'FOD', 'LUX', 'BKP', 'NONE'];

const tripBriefSchema = {
    type: Type.OBJECT,
    properties: {
        heard: { type: Type.BOOLEAN },
        destination: { type: Type.STRING },
        days: { type: Type.INTEGER },
        budget: { type: Type.NUMBER },
        persona: { type: Type.STRING, format: 'enum', enum: PERSONA_CODES },
        interests: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['heard']
};

const tripBriefPrompt = `Listen to this audio clip of someone describing a trip they want planned.
Pull out whichever of these the speaker actually mentions — leave a field out entirely if it truly
isn't covered, don't fabricate facts that weren't said:
- destination: a real place, as "City, Country" (or just "Country"), correcting obvious mishearings
- days: trip length in whole days, if a duration is mentioned
- budget: a total trip budget in US dollars, if a number is mentioned (digits only, no symbols)
- persona: which traveler style they describe. This is NEVER spoken as a literal code — you must
  infer it from descriptive language about how they want to travel (pace, activities, spending style).
  Map it to exactly one of these codes whenever the description clearly fits one:
  ADV = Adventurer (hiking, outdoors, adrenaline)
  RLX = Relaxer (beaches, spa, slow pace)
  CUL = Culture Seeker (museums, history, architecture)
  FOD = Foodie (food, markets, dining)
  LUX = Luxury (fine dining, private tours, five-star)
  BKP = Backpacker (hostels, budget travel)
  NONE = no traveler style mentioned at all — only use this if there's truly nothing to infer from
- interests: any specific activities or interests they list, or that are clearly implied by how they
  describe the trip

Set heard to true only if the speaker clearly describes an actual trip (at least a destination or a
travel intent). Filler words, hesitation, silence, or unrelated speech are NOT a trip — set heard to
false in those cases and omit the other fields.`;

router.post(
    '/generate-from-audio',
    upload.single('audio'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Audio is required'
                });
            }

            const prompt = req.body.prompt ||
                'Transcribe and summarize this audio';

            const response = await ai.models.generateContent({
                model,
                contents: [
                    {
                        text: prompt
                    },
                    {
                        inlineData: {
                            mimeType: req.file.mimetype,
                            data: fs.readFileSync(req.file.path).toString('base64')
                        }
                    }
                ]
            });

            const outputFile = `${path.parse(req.file.filename).name}.json`;
            fs.writeFileSync(
                path.join(outputsDir, outputFile),
                JSON.stringify({ prompt, text: response.text }, null, 2)
            );

            res.json({
                success: true,
                text: response.text,
                outputFile
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

router.post(
    '/transcribe-trip-brief',
    upload.single('audio'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Audio is required'
                });
            }

            const response = await ai.models.generateContent({
                model,
                contents: [
                    { text: tripBriefPrompt },
                    {
                        inlineData: {
                            mimeType: req.file.mimetype,
                            data: fs.readFileSync(req.file.path).toString('base64')
                        }
                    }
                ],
                config: {
                    temperature: 0,
                    responseMimeType: 'application/json',
                    responseSchema: tripBriefSchema
                }
            });

            const result = JSON.parse(response.text);

            if (!result.heard) {
                return res.status(422).json({
                    success: false,
                    message: 'Could not make out a trip in that recording'
                });
            }

            const fields = {};
            if (result.destination) fields.destination = result.destination;
            if (Number.isFinite(result.days) && result.days > 0) fields.days = Math.round(result.days);
            if (Number.isFinite(result.budget) && result.budget > 0) fields.budget = Math.round(result.budget);
            if (result.persona && result.persona !== 'NONE') fields.persona = result.persona;
            if (Array.isArray(result.interests) && result.interests.length) fields.interests = result.interests;

            if (Object.keys(fields).length === 0) {
                return res.status(422).json({
                    success: false,
                    message: 'Could not make out a trip in that recording'
                });
            }

            res.json({
                success: true,
                fields
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: error.message
            });
        } finally {
            if (req.file) {
                fs.unlink(req.file.path, () => {});
            }
        }
    }
);

export default router;
