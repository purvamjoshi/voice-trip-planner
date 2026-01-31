"use client";

import { useState, useCallback } from "react";
import { ItineraryDisplay, DayPlan } from "@/components/itinerary-display";
import { VapiAssistant } from "@/components/vapi-assistant";
import { ChatInterface } from "@/components/chat-interface";
import { MessageSquare, Mic, Sun } from "lucide-react";

export default function Home() {
  const [itinerary, setItinerary] = useState<DayPlan[] | null>(null);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [mode, setMode] = useState<'voice' | 'text'>('text'); // Default to text as requested for testing

  const handleTranscript = useCallback((role: 'user' | 'ai', text: string) => {
    setTranscript(prev => [...prev, { role, text }]);
  }, []);

  const handleItineraryUpdate = useCallback((data: any) => {
    setItinerary(data);
  }, []);

  // Mock initial data for visualization testing
  // useEffect(() => {
  //   setItinerary([
  //       {
  //           day: 1,
  //           summary: "Arrival and Beach Relaxation",
  //           items: [
  //               { id: '1', time: '10:00 AM', activity: 'Arrive at Dabolim Airport', description: 'Pick up rental car.', type: 'travel' },
  //               { id: '2', time: '12:00 PM', activity: 'Check-in at Hotel', description: 'Ocean view suite at Taj Exotica.', type: 'relax' },
  //               { id: '3', time: '01:30 PM', activity: 'Lunch at Martin\'s Corner', description: 'Famous Goan fish curry.', type: 'food', location: 'Betalbatim' },
  //           ]
  //       }
  //   ])
  // }, [])

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans selection:bg-blue-100 flex flex-col">

      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-white/80 dark:bg-black/80 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sun className="w-6 h-6 text-orange-500 animate-spin-slow" />
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-orange-500 to-pink-600 bg-clip-text text-transparent">
              Goa Voice Planner
            </h1>
          </div>

          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg">
            <button
              onClick={() => setMode('text')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${mode === 'text' ? 'bg-white dark:bg-black shadow-sm text-indigo-600' : 'text-zinc-500'}`}
            >
              <MessageSquare className="w-3 h-3" /> Text
            </button>
            <button
              onClick={() => setMode('voice')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${mode === 'voice' ? 'bg-white dark:bg-black shadow-sm text-indigo-600' : 'text-zinc-500'}`}
            >
              <Mic className="w-3 h-3" /> Voice
            </button>
          </div>
        </div>
      </header>

      <main className="pt-24 px-6 pb-20 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">

        {/* Left Col: Itinerary */}
        <div className="lg:col-span-2">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">Your Trip to Goa</h2>
            <p className="text-zinc-500">Ask Kabir to plan your perfect getaway.</p>
          </div>
          <ItineraryDisplay plan={itinerary} />
        </div>

        {/* Right Col: Interaction (Chat or Voice Transcript) */}
        <div className="lg:col-span-1 h-[600px] sticky top-24">
          {mode === 'text' ? (
            <ChatInterface
              onItineraryUpdate={handleItineraryUpdate}
              itinerary={itinerary}
            />
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 h-full flex flex-col shadow-sm">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Live Transcript
              </h3>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-zinc-200">
                {transcript.length === 0 && (
                  <p className="text-zinc-400 text-sm italic text-center mt-20">Start talking to see the conversation here...</p>
                )}
                {transcript.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-zinc-400 mb-1 uppercase">{msg.role}</span>
                    <div className={`rounded-lg p-3 text-sm max-w-[90%] ${msg.role === 'user'
                      ? 'bg-blue-50 text-blue-900 dark:bg-blue-900/30 dark:text-blue-100 rounded-tr-none'
                      : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 rounded-tl-none'
                      }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Voice Controller (Only active in Voice Mode) */}
      <div className={mode === 'voice' ? 'block' : 'hidden'}>
        <VapiAssistant onTranscript={handleTranscript} onItineraryUpdate={handleItineraryUpdate} />
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-zinc-400 text-sm border-t border-zinc-200 dark:border-zinc-800">
        <p>Vibe coded by <span className="font-semibold text-indigo-500">@purvamjoshi</span></p>
      </footer>

    </div>
  );
}
