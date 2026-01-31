import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { TOOLS_DEFINITION, executeTool } from '@/lib/tools';

// System prompt specific for Chat Mode (simulating Kabir)
const SYSTEM_PROMPT = `
You are Kabir, a local expert travel planner for Goa.
Your goal is to help users plan a trip to Goa via text chat.
Tone: Warm, "Susegad" (relaxed), helpful, concise.
Always keep your text responses short (under 3 sentences).

CRITICAL: To find places or update the itinerary, you MUST NOT just describe it. You MUST output a tool command in this exact format directly in your response:

<tool name="find_places">
{"category": "beaches", "location": "North Goa"}
</tool>

<tool name="update_itinerary">
{"itinerary": [{"day": 1, "summary": "Beach Day", "items": [{"time": "10am", "activity": "Baga Beach"}]}]}
</tool>

Example:
User: "Plan a trip to Baga."
Kabir: "Baga is great! I've added it to your plan."
<tool name="update_itinerary">
{"itinerary": [...]}
</tool>
`;

export async function POST(req: Request) {
    try {
        const groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });

        const { messages, itinerary } = await req.json();

        // Create Context Message
        let contextMessage = "IMPORTANT: If you have a plan, you must output the <tool name=\"update_itinerary\"> block NOW. Do not ask for permission.";

        if (itinerary) {
            contextMessage += `\n\nCURRENT ITINERARY STATE:\n${JSON.stringify(itinerary)}\n\nUser wants to modify THIS specific plan. Always preserve existing items unless asked to remove them.`;
        }

        // Append system prompt and Force Reminder
        const allMessages = [
            { role: 'system', content: SYSTEM_PROMPT },
            // One-Shot Example to teach the model
            { role: 'user', content: "Plan a trip to Panjim." },
            { role: 'assistant', content: "I've planned a day in Panjim for you.\n<tool name=\"update_itinerary\">\n{\"itinerary\": [{\"day\": 1, \"summary\": \"Panjim City\", \"items\": [{\"time\": \"10am\", \"activity\": \"Fontainhas Walk\"}]}]}\n</tool>" },
            ...messages,
            { role: 'system', content: contextMessage }
        ];

        // 1. Call LLM
        const completion = await groq.chat.completions.create({
            messages: allMessages as any,
            model: "llama-3.3-70b-versatile",
            max_tokens: 1024,
            temperature: 0.1 // Lower temperature for more deterministic tool use
        });

        const choice = completion.choices[0];
        const message = choice.message;

        let toolResponse = null;
        let finalContent = message.content || "";

        console.log("--- Raw LLM Response ---");
        console.log(finalContent);
        console.log("------------------------");

        // 2. Parse Simulated Tool Calls
        // Regex handles:
        // - name="foo" or name='foo'
        // - permissive spacing
        // - captures content inside tags
        const regex = /<tool\s+name=["']?(\w+)["']?\s*>([\s\S]*?)<\/tool>/i;
        const match = finalContent.match(regex);

        if (match) {
            const functionName = match[1];
            let rawArgs = match[2].trim();

            try {
                // Attempt to find the first '{' and last '}' to handle potential noise
                const firstBrace = rawArgs.indexOf('{');
                const lastBrace = rawArgs.lastIndexOf('}');

                if (firstBrace !== -1 && lastBrace !== -1) {
                    rawArgs = rawArgs.substring(firstBrace, lastBrace + 1);
                }

                const functionArgs = JSON.parse(rawArgs);
                console.log(`[Chat] Executing tool (Simulated): ${functionName}`);

                const toolResult = await executeTool(functionName, functionArgs);

                if (functionName === 'update_itinerary') {
                    toolResponse = {
                        type: 'itinerary_update',
                        data: (toolResult as any).data
                    };

                    // Remove the tool block from the text shown to user
                    // We re-run the match against the FULL string to ensure we replace the exact block
                    finalContent = finalContent.replace(match[0], '').trim();
                    if (!finalContent) finalContent = "I've updated your plan.";
                } else {
                    // It's a search tool (find_places), let's feed it back for a final answer
                    const stringResult = JSON.stringify(toolResult);

                    // Recursive call with result
                    const followUpMessages = [
                        ...allMessages,
                        { role: 'assistant', content: finalContent },
                        { role: 'user', content: `Tool Result: ${stringResult}. Now answer my original request.` }
                    ];

                    const finalCompletion = await groq.chat.completions.create({
                        messages: followUpMessages as any,
                        model: "llama-3.3-70b-versatile",
                        max_tokens: 1024
                    });
                    finalContent = finalCompletion.choices[0].message.content || "";
                    // Clean up internal thoughts if any
                    finalContent = finalContent?.replace(regex, '').trim() || "";
                }

            } catch (e) {
                console.error("Failed to parse simulated tool args", e);
            }
        }

        return NextResponse.json({
            role: 'assistant',
            content: finalContent,
            toolResponse
        });

    } catch (error: any) {
        console.error("Chat API Error Detailed:", error);
        return NextResponse.json({
            error: "Internal Server Error",
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}
