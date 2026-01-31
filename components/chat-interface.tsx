"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Bot, User } from "lucide-react";
import { clsx } from "clsx";

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

interface ChatInterfaceProps {
    onItineraryUpdate: (data: any) => void;
    itinerary: any; // Add generic itinerary prop
}

export function ChatInterface({ onItineraryUpdate, itinerary }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            // Pass full history (excluding system for now, backend adds it)
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Send last 6 messages + Current Itinerary for context preservation
                body: JSON.stringify({
                    messages: [...messages, userMsg].slice(-6),
                    itinerary: itinerary // Send current state
                })
            });

            if (!res.ok) throw new Error("Failed to send message");

            const data = await res.json();

            const aiMsg: Message = { role: 'assistant', content: data.content };
            setMessages(prev => [...prev, aiMsg]);

            if (data.toolResponse && data.toolResponse.type === 'itinerary_update') {
                console.log("Updating itinerary via Chat...");
                onItineraryUpdate(data.toolResponse.data);
            }

        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between">
                <h3 className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-indigo-500" />
                    Kabir (Text Mode)
                </h3>
                <span className="text-xs text-green-500 font-medium px-2 py-1 bg-green-500/10 rounded-full">Online</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-zinc-400 mt-10">
                        <p className="text-sm">Say "Hi" to start planning your Goa trip.</p>
                    </div>
                )}

                {messages.map((m, i) => (
                    <div key={i} className={clsx(
                        "flex gap-3 max-w-[90%]",
                        m.role === 'user' ? "ml-auto flex-row-reverse" : ""
                    )}>
                        <div className={clsx(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            m.role === 'user' ? "bg-blue-600" : "bg-indigo-600"
                        )}>
                            {m.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                        </div>

                        <div className={clsx(
                            "p-3 rounded-lg text-sm whitespace-pre-wrap leading-relaxed",
                            m.role === 'user'
                                ? "bg-blue-600 text-white rounded-tr-none shadow-md"
                                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-zinc-200 dark:border-zinc-700"
                        )}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 rounded-tl-none border border-zinc-200 dark:border-zinc-700">
                            <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full pl-4 pr-12 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 rounded-lg transition-colors text-white"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </div>
    );
}
