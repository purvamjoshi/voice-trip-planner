# 🌴 Goa Voice Planner

An intelligent, voice-first AI travel companion specialized for planning trips to **Goa, India**.

Use your voice (or text chat) to plan a perfect getaway. The AI, **Kabir**, embodies the local *Susegad* vibe and helps you create detailed, day-by-day itineraries based on your persona (Relaxed, Party, or Cultural).

![Project Status](https://img.shields.io/badge/Status-Spec_Mode-orange) ![Vibe](https://img.shields.io/badge/Vibe-Susegad-blue)

## 🚀 capabilities

- **🗣️ Voice & Text Modes**: Talk naturally to Kabir using Vapi.ai's low-latency voice pipeline, or switch to Text Mode for silent planning.
- **🗺️ Real-World Knowledge**:
    - **RAG (Retrieval Augmented Generation)**: Indexes **Wikivoyage** data to know about Goa's history, beaches, and culture.
    - **Live Maps**: Uses **OpenStreetMap** (Overpass API) to find real restaurants, hotels, and attractions nearby.
- **📅 Dynamic Itinerary**: Visualizes your trip plan in real-time on the dashboard as you discuss it.
- **⚡ Super Fast**: Powered by **Llama 3.3 70B** on **Groq** for near-instant responses.

## 🏗️ Architecture

The project is built as a **Hybrid AI App**:
1.  **Frontend (The Face)**: Next.js 14 (App Router) + Tailwind CSS. Handles the UI, Vapi SDK connection, and State Management.
2.  **Voice Layer (The Ears/Mouth)**: **Vapi.ai** manages the WebRTC connection, Voice Activity Detection, and Speech-to-Text.
3.  **Intelligence (The Brain)**:
    -   **Orchestrator**: Vapi (Voice Mode) or Local API (Text Mode) routes user intent.
    -   **LLM**: **Groq** (Llama 3.3) Generates responses and decides which tools to call.
4.  **Tools (The Hands)**:
    -   `/api/tools`: Exposes backend functions to the AI.
    -   `find_places`: Queries OpenStreetMap.
    -   `get_destination_info`: Searches indexed Wikivoyage chunks.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Voice AI**: [Vapi.ai](https://vapi.ai/)
- **LLM Inference**: [Groq](https://groq.com/) (Llama-3.3-70b-versatile)
- **Data Source**: [Wikivoyage](https://en.wikivoyage.org/wiki/Goa) & [OpenStreetMap](https://www.openstreetmap.org/)

## ⚡ Getting Started

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd voice-trip-planner
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root:
```env
# Your Vapi Public Key (from Dashboard)
NEXT_PUBLIC_VAPI_KEY=your_vapi_public_key

# Your Groq API Key (for Text Mode & Tools)
GROQ_API_KEY=your_groq_api_key
```

### 3. Run Locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

### 4. Expose for Voice Tools (Crucial!)
For Vapi to call your local `find_places` tool, your localhost must be accessible online.
```bash
ngrok http 3000
```
Copy the https URL (e.g., `https://xyz.ngrok-free.app`) and update your **Vapi Assistant Server URL** to `https://xyz.ngrok-free.app/api/tools`.

## 📂 Project Structure

- `app/api/tools`: Backend route handling tool calls (RAG/OSM).
- `app/api/chat`: Backend route for Text Mode (LLM interaction).
- `components/vapi-assistant.tsx`: Manages Voice connection & visualizers.
- `lib/rag-service.ts`: Logic for searching Wikivoyage data.
- `lib/osm-service.ts`: Logic for querying OpenStreetMap.
- `data/goa-data.json`: Pre-processed knowledge base.

---
*Vibe coded by @purvamjoshi*
