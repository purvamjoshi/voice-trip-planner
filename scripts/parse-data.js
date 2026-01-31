const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const inputPath = path.join(__dirname, '../data/goa-raw.html');
const outputPath = path.join(__dirname, '../data/goa-data.json');

function parseData() {
    console.log("Parsing HTML...");
    const html = fs.readFileSync(inputPath, 'utf8');
    const $ = cheerio.load(html);

    const chunks = [];

    // Wikivoyage modern view uses <section> tags
    $('section').each((i, el) => {
        const $section = $(el);
        let title = $section.find('h2, h3').first().text().trim();

        // Fallback if no h2 inside (e.g. intro section sometimes)
        if (!title) {
            // Try getting it from aria-labelledby if available, or just use a generic ID
            const ariaLabel = $section.attr('aria-labelledby');
            if (ariaLabel) title = ariaLabel;
            else if ($section.attr('data-mw-section-id') === "0") title = "Introduction";
        }

        // Ignore empty titles or meta sections
        if (!title) return;

        // Get text content
        // We clone the section to remove non-content elements without affecting the original if needed
        const $clone = $section.clone();
        $clone.find('script, style, .mw-editsection, .noprint, .mw-ref').remove();

        let content = $clone.text().replace(/\s+/g, ' ').trim();

        if (content.length > 50) { // arbitrary min length to avoid empty/useless sections
            chunks.push({
                title,
                content
            });
        }
    });

    const finalData = {
        source: "Wikivoyage",
        url: "https://en.wikivoyage.org/wiki/Goa",
        updatedAt: new Date().toISOString(),
        sections: chunks
    };

    fs.writeFileSync(outputPath, JSON.stringify(finalData, null, 2));
    console.log(`Parsed ${chunks.length} sections. Saved to ${outputPath}`);
}

parseData();
