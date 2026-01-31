const fs = require('fs');
const path = require('path');

const url = "https://en.wikivoyage.org/wiki/Goa";
const outputPath = path.join(__dirname, '../data/goa-raw.html');

async function fetchData() {
    console.log(`Fetching ${url}...`);
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const text = await response.text();
        fs.writeFileSync(outputPath, text);
        console.log(`Successfully saved to ${outputPath}`);
    } catch (error) {
        console.error("Failed to fetch data:", error);
        process.exit(1);
    }
}

fetchData();
