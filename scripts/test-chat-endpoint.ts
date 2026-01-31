import fetch from 'node-fetch';

async function testChat() {
    console.log("Testing /api/chat endpoint...");

    try {
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [
                    { role: 'user', content: "Generate a 2-day party itinerary for North Goa right now. Output the <tool> block immediately. Do not chatter." }
                ]
            })
        });

        if (!response.ok) {
            console.error(`Error: ${response.status} ${response.statusText}`);
            console.error(await response.text());
            return;
        }

        const data = await response.json();
        console.log("\n--- AI Response ---");
        console.log(data.content);

        console.log("\n--- Tool Response (Itinerary) ---");
        if (data.toolResponse && data.toolResponse.type === 'itinerary_update') {
            console.log("SUCCESS: Itinerary received!");
            console.log(JSON.stringify(data.toolResponse.data, null, 2).substring(0, 300) + "... (truncated)");
        } else {
            console.error("FAILURE: No itinerary update in response.");
            console.log("Full Response:", JSON.stringify(data, null, 2));
        }

    } catch (e) {
        console.error("Connection failed. Is the server running on port 3000?", e);
    }
}

testChat();
