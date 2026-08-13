import fs from 'fs/promises';
import path from 'path';

const [, , sourceDir, destDir, ...promptParts] = process.argv;
const prompt = promptParts.join(' ') || undefined;
const apiUrl = process.env.API_URL || 'http://localhost:3000/generate-from-image';

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']);

if (!sourceDir || !destDir) {
    console.error('Usage: node scripts/batch-image.js <sourceFolder> <destinationFolder> [prompt]');
    process.exit(1);
}

async function run() {
    await fs.mkdir(destDir, { recursive: true });

    const entries = await fs.readdir(sourceDir, { withFileTypes: true });
    const imageFiles = entries
        .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
        .map((entry) => entry.name);

    if (imageFiles.length === 0) {
        console.log(`No image files found in ${sourceDir}`);
        return;
    }

    for (const fileName of imageFiles) {
        console.log(`Processing ${fileName}...`);

        try {
            const buffer = await fs.readFile(path.join(sourceDir, fileName));

            const form = new FormData();
            form.append('image', new Blob([buffer]), fileName);
            if (prompt) form.append('prompt', prompt);

            const response = await fetch(apiUrl, { method: 'POST', body: form });
            const data = await response.json();

            const outputName = `${path.parse(fileName).name}.json`;
            await fs.writeFile(path.join(destDir, outputName), JSON.stringify(data, null, 2));

            console.log(`  -> ${data.success ? 'done' : 'failed'}: ${outputName}`);
        } catch (error) {
            console.error(`  -> error processing ${fileName}: ${error.message}`);
        }
    }
}

run();
