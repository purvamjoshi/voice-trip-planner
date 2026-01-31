export async function findPlaces(category: string, city: string = 'Goa'): Promise<any[]> {
    console.log(`Searching for ${category} in ${city}`);

    // Map common user terms to OSM tags
    // This is a heuristic mapping
    let tagQuery = "";

    const cat = category.toLowerCase();
    if (cat.includes('food') || cat.includes('restaurant') || cat.includes('eat')) {
        tagQuery = `["amenity"~"restaurant|cafe|fast_food"]`;
    } else if (cat.includes('beach')) {
        tagQuery = `["natural"="beach"]`;
    } else if (cat.includes('museum') || cat.includes('history') || cat.includes('culture')) {
        tagQuery = `["tourism"~"museum|attraction|viewpoint"]`;
    } else if (cat.includes('hotel') || cat.includes('stay')) {
        tagQuery = `["tourism"="hotel"]`;
    } else if (cat.includes('shopping') || cat.includes('market')) {
        tagQuery = `["shop"]`;
    } else {
        // Generic tourism fallback
        tagQuery = `["tourism"]`;
    }

    // Overpass QL
    // Bounding box for Goa approx: 14.9, 73.6, 15.8, 74.3
    // Or use geocoding? For simplicity, we'll use a hardcoded bbox for Goa
    const bbox = "14.9,73.6,15.8,74.3";

    const query = `
        [out:json][timeout:25];
        (
          node${tagQuery}(${bbox});
          way${tagQuery}(${bbox});
          relation${tagQuery}(${bbox});
        );
        out center 5;
    `;

    try {
        const response = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query
        });

        if (!response.ok) {
            throw new Error(`Overpass API error: ${response.statusText}`);
        }

        const data = await response.json();

        // Transform to simplified format
        return data.elements.map((el: any) => {
            const tags = el.tags || {};
            return {
                name: tags.name || "Unnamed Place",
                type: tags.amenity || tags.tourism || tags.natural || 'place',
                lat: el.lat || el.center?.lat,
                lon: el.lon || el.center?.lon,
                description: tags.description || tags.cuisine || ""
            };
        }).filter((p: any) => p.name !== "Unnamed Place");

    } catch (error) {
        console.error("OSM Search failed:", error);
        return [];
    }
}
