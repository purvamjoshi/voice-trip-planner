import { searchGoaInfo } from './rag-service';
import { findPlaces } from './osm-service';

export const TOOLS_DEFINITION = [
    {
        type: "function",
        function: {
            name: "get_destination_info",
            description: "Get travel information about Goa. Use this to answer user questions or provide context.",
            parameters: {
                type: "object",
                properties: {
                    query: { type: "string", description: "The topic to search for" }
                },
                required: ["query"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "find_places",
            description: "Find specific places like restaurants, hotels, beaches, museums using OpenStreetMap.",
            parameters: {
                type: "object",
                properties: {
                    category: { type: "string", description: "Category of place" },
                    location: { type: "string", description: "Specific area in Goa (optional)" }
                },
                required: ["category"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "update_itinerary",
            description: "Update the visual itinerary displayed to the user.",
            parameters: {
                type: "object",
                properties: {
                    itinerary: {
                        type: "array",
                        items: { type: "object", properties: {}, additionalProperties: true }
                        // Simplified schema for internal validation, LLM usually gets it right
                    }
                },
                required: ["itinerary"]
            }
        }
    }
];

export async function executeTool(name: string, args: any) {
    if (name === 'get_destination_info') {
        return searchGoaInfo(args.query);
    } else if (name === 'find_places') {
        const places = await findPlaces(args.category, args.location);
        return JSON.stringify(places.slice(0, 5));
    } else if (name === 'update_itinerary') {
        // For the chat mode, we will return the itinerary data so the UI can parse it.
        return { itinerary_update: true, data: args.itinerary };
    }
    return "Tool not found";
}
