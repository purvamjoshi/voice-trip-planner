import fs from 'fs';
import path from 'path';

// Load data at module scope (cached)
let goaData: any = null;

try {
    const dataPath = path.join(process.cwd(), 'data', 'goa-data.json');
    if (fs.existsSync(dataPath)) {
        const fileContent = fs.readFileSync(dataPath, 'utf-8');
        goaData = JSON.parse(fileContent);
    }
} catch (error) {
    console.error("Failed to load RAG data:", error);
}

export function searchGoaInfo(query: string): string {
    if (!goaData || !goaData.sections) {
        return "I'm sorry, I don't have access to my traveler's notebook (Wikivoyage data) right now.";
    }

    const q = query.toLowerCase();

    // Simple scoring: 
    // Title match = 10 pts
    // Content match = 1 pt per keyword occurrence

    const scores = goaData.sections.map((section: any) => {
        let score = 0;
        const title = section.title.toLowerCase();
        const content = section.content.toLowerCase();

        if (title.includes(q)) score += 100; // Strong match on title

        // Check for individual words in query
        const words = q.split(' ').filter(w => w.length > 3);

        words.forEach(word => {
            if (title.includes(word)) score += 10;
            // Count occurrences in content (capped at 5 to avoid long spammy sections winning)
            const matches = content.split(word).length - 1;
            score += Math.min(matches, 5) * 2;
        });

        return { section, score };
    });

    // Sort by score
    scores.sort((a: any, b: any) => b.score - a.score);

    // Take top 3 relevant sections
    const topResults = scores.filter((s: any) => s.score > 0).slice(0, 3);

    if (topResults.length === 0) {
        // If no specific match, maybe return Intro or general "Understand" if query is generic?
        // For now, return generic message.
        return "I looked through my guide but couldn't find specific details matching that.";
    }

    // Format output
    return topResults.map((r: any) => `## ${r.section.title}\n${r.section.content.substring(0, 500)}...`).join("\n\n");
}
