import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { Type } from '@google/genai';
import { ai, model } from '../ai.js';
import { upload, outputsDir } from '../upload.js';

const router = Router();

const destinationPhotoSchema = {
    type: Type.OBJECT,
    properties: {
        identified: { type: Type.BOOLEAN },
        destination: { type: Type.STRING }
    },
    required: ['identified']
};

router.post(
    '/generate-from-image',
    upload.single('image'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Image is required'
                });
            }

            const prompt = req.body.prompt || 'Describe this image';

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
    '/identify-destination',
    upload.single('image'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Image is required'
                });
            }

            const response = await ai.models.generateContent({
                model,
                contents: [
                    {
                        text: 'Look at this photo. If it clearly shows a real, identifiable travel destination — ' +
                            'a landmark, cityscape, natural site, or place with recognizable features — identify it ' +
                            'as "City, Country" (or "Landmark, Country" for a specific landmark). ' +
                            'If the photo does not clearly show an identifiable real place, set identified to false ' +
                            'and omit destination. Do not guess at a generic or ambiguous scene.'
                    },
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
                    responseSchema: destinationPhotoSchema
                }
            });

            const result = JSON.parse(response.text);

            if (!result.identified || !result.destination) {
                return res.status(422).json({
                    success: false,
                    message: "Couldn't recognize a destination in that photo"
                });
            }

            res.json({
                success: true,
                destination: result.destination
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
