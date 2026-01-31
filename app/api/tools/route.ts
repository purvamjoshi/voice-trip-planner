import { NextResponse } from 'next/server';
import { searchGoaInfo } from '@/lib/rag-service';
import { findPlaces } from '@/lib/osm-service';

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // Vapi payload structure for Server URL calls:
        // { message: { type: "tool-calls", toolCalls: [ { id, type, function: { name, arguments } } ] } }

        const toolCall = body.message?.toolCalls?.[0];

        if (!toolCall || toolCall.type !== 'function') {
            return NextResponse.json({ results: [] });
        }

        const { name, arguments: argsString } = toolCall.function;
        // Vapi sometimes sends args as string, sometimes object? Usually string in JSON format.
        const args = typeof argsString === 'string' ? JSON.parse(argsString) : argsString;

        console.log(`Received tool call: ${name}`, args);

        let result = "";

        if (name === 'get_destination_info') {
            result = searchGoaInfo(args.query);
        } else if (name === 'find_places') {
            const places = await findPlaces(args.category, args.location);
            result = JSON.stringify(places.slice(0, 5)); // Limit to 5
        } else if (name === 'update_itinerary') {
            // This would interact with state, but since this is stateless API, 
            // we might just return a success message or the updated JSON to be spoken.
            // For the "Companion UI", we'd need a real database or push via WebSockets.
            // For now, we'll just echo it back.
            result = "Itinerary updated.";
        } else {
            result = "Tool not found.";
        }

        // Return format expected by Vapi
        return NextResponse.json({
            results: [
                {
                    toolCallId: toolCall.id,
                    result: result
                }
            ]
        });

    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
