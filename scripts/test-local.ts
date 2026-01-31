
// We need to handle the imports from @/lib which is an alias.
// In a standalone script without proper path alias setup in tsconfig-paths, this might fail.
// So we will import relatively for this test script.

import { searchGoaInfo } from '../lib/rag-service';
import { findPlaces } from '../lib/osm-service';

async function runTests() {
    console.log("=== Testing RAG Service ===");
    const info = searchGoaInfo("history of goa");
    console.log("Query: 'history of goa'");
    console.log("Result Length:", info.length);
    console.log("Snippet:", info.substring(0, 150) + "...");

    const beachInfo = searchGoaInfo("best beaches");
    console.log("\nQuery: 'best beaches'");
    console.log("Result Length:", beachInfo.length);

    console.log("\n=== Testing OSM Service ===");
    console.log("Searching for 'museums'...");
    const museums = await findPlaces("museums");
    console.log(`Found ${museums.length} museums:`);
    museums.slice(0, 3).forEach(p => console.log(`- ${p.name} (${p.lat}, ${p.lon})`));

    console.log("\nSearching for 'food'...");
    const food = await findPlaces("food");
    console.log(`Found ${food.length} food places.`);
    if (food.length > 0) console.log(`Example: ${food[0].name}`);

}

runTests().catch(console.error);
