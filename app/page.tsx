"use client";

import { useState } from "react";
import { ItineraryDisplay, DayPlan } from "@/components/itinerary-display";
import { VapiAssistant } from "@/components/vapi-assistant";

export default function Home() {
  const [itinerary, setItinerary] = useState<DayPlan[] | null>(null);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'ai', text: string }[]>([]);

  const handleTranscript = (role: 'user' | 'ai', text: string) => {
    setTranscript(prev => [...prev, { role, text }]);
  };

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
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans selection:bg-blue-100">

      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-white/80 dark:bg-black/80 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Goa Voice Planner
          </h1>
          <div className="text-xs font-mono text-zinc-400">
            v1.0 • Spec Mode
          </div>
        </div>
      </header>

      <main className="pt-24 px-6 pb-40 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">

        {/* Left Col: Itinerary */}
        <div className="lg:col-span-2">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">Your Trip to Goa</h2>
            <p className="text-zinc-500">Ask Kabir to plan your perfect getaway.</p>
          </div>
          <ItineraryDisplay plan={itinerary} />
        </div>

        {/* Right Col: Live Transcript & Context */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 h-[60vh] flex flex-col shadow-sm sticky top-24">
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
        </div>

      </main>

      {/* Voice Controller */}
      <VapiAssistant onTranscript={handleTranscript} />

    </div>
  );
}
