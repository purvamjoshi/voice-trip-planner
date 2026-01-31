import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { TOOLS_DEFINITION, executeTool } from '@/lib/tools';

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// System prompt specific for Chat Mode (simulating Kabir)
const SYSTEM_PROMPT = `
You are Kabir, a local expert travel planner for Goa.
Your goal is to help users plan a trip to Goa via text chat.
Tone: Warm, "Susegad" (relaxed), helpful, concise.
Use tools to find real places and update the itinerary.
When you have a plan, call 'update_itinerary' to show it to the user.
Always keep your text responses short (under 3 sentences) as if texting a friend.
`;

export async function POST(req: Request) {
    try {
        const { messages, itinerary } = await req.json();

        // Append system prompt if it's the start
        const allMessages = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...messages
        ];

        // 1. First Call to LLM
        const completion = await groq.chat.completions.create({
            messages: allMessages,
            model: "llama3-70b-8192", // Using Groq's fast model
            tools: TOOLS_DEFINITION as any,
            tool_choice: "auto",
            max_tokens: 1024
        });

        const choice = completion.choices[0];
        const message = choice.message;

        let toolResponse = null;
        let finalContent = message.content;

        // 2. Handle Tool Calls
        if (message.tool_calls && message.tool_calls.length > 0) {
            const toolCall = message.tool_calls[0];
            const functionName = toolCall.function.name;
            const functionArgs = JSON.parse(toolCall.function.arguments);

            console.log(`[Chat] Executing tool: ${functionName}`);

            const toolResult = await executeTool(functionName, functionArgs);

            // If tool was update_itinerary, we capture that specifically
            if (functionName === 'update_itinerary') {
                toolResponse = {
                    type: 'itinerary_update',
                    data: (toolResult as any).data
                };
                // We don't necessarily need to feed this back to LLM if we just want to update UI
                // But for chat continuity, let's feed a success message back
                allMessages.push(message);
                allMessages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    content: "Itinerary updated successfully on screen."
                });
            } else {
                // For search tools, we feed the result back to generate the final answer
                allMessages.push(message);
                allMessages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    content: JSON.stringify(toolResult)
                });
            }

            // 3. Second Call to LLM (to generate text after tool)
            const finalCompletion = await groq.chat.completions.create({
                messages: allMessages,
                model: "llama3-70b-8192",
            });
            finalContent = finalCompletion.choices[0].message.content;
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
            details: error.message || String(error)
        }, { status: 500 });
    }
}
