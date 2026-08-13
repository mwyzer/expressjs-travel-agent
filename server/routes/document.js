import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { ai, model } from '../ai.js';
import { upload, outputsDir } from '../upload.js';

const router = Router();

router.post(
    '/generate-from-document',
    upload.single('document'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Document is required'
                });
            }

            const prompt = req.body.prompt ||
                'Summarize this document';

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

export default router;
