"use client";

import { useEffect, useState, useRef } from "react";
import Vapi from "@vapi-ai/web";
import { Mic, Square, Loader2, Volume2 } from "lucide-react";
import { clsx } from "clsx";

// Helper to get key securely or prompted
const VAPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_KEY || "fb8bb339-2b32-4z4g-94z33"; // Placeholder or env
const ASSISTANT_ID = "7c0a4b97-194b-49d4-aa0f-7e3c6f539870"; // Kabir

interface VapiAssistantProps {
    onTranscript?: (role: "user" | "ai", text: string) => void;
    onItineraryUpdate?: (data: any) => void;
}

export function VapiAssistant({ onTranscript, onItineraryUpdate }: VapiAssistantProps) {
    const [connecting, setConnecting] = useState(false);
    const [connected, setConnected] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const vapiRef = useRef<Vapi | null>(null);
    const [volume, setVolume] = useState(0);

    // Refs to keep latest callbacks without triggering re-effects
    const onTranscriptRef = useRef(onTranscript);
    const onItineraryUpdateRef = useRef(onItineraryUpdate);

    useEffect(() => {
        onTranscriptRef.current = onTranscript;
        onItineraryUpdateRef.current = onItineraryUpdate;
    });

    useEffect(() => {
        const vapi = new Vapi(VAPI_PUBLIC_KEY);
        vapiRef.current = vapi;

        vapi.on("error", (e) => {
            console.error("Vapi Error:", e);
        });

        vapi.on("call-start", () => {
            console.log("Call started");
            setConnecting(false);
            setConnected(true);
        });

        vapi.on("call-end", () => {
            console.log("Call ended");
            setConnected(false);
            setIsSpeaking(false);
            setVolume(0);
        });

        vapi.on("speech-start", () => {
            console.log("Speech started");
            setIsSpeaking(true);
        });

        vapi.on("speech-end", () => {
            console.log("Speech ended");
            setIsSpeaking(false);
        });

        vapi.on("volume-level", (level) => {
            // level is usually 0 to 1
            setVolume(level);
        });

        vapi.on("message", (message) => {
            // Log all transcripts for debugging
            if (message.type === "transcript") {
                console.log(`Transcript (${message.transcriptType}):`, message.transcript);
            }

            if (message.type === "transcript" && message.transcriptType === "final") {
                onTranscriptRef.current?.(message.role === "assistant" ? "ai" : "user", message.transcript);
            }

            if (message.type === "function-call" && message.functionCall.name === "update_itinerary") {
                const params = message.functionCall.parameters;
                if (params && params.itinerary) {
                    onItineraryUpdateRef.current?.(params.itinerary);
                }
            }
        });

        return () => {
            vapi.stop();
        };
    }, []); // Empty dependency array: only initialize once on mount

    const toggleCall = async () => {
        if (connected) {
            vapiRef.current?.stop();
        } else {
            setConnecting(true);
            try {
                await vapiRef.current?.start(ASSISTANT_ID);
            } catch (err) {
                console.error("Failed to start Vapi", err);
                setConnecting(false);
            }
        }
    };

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">
            {connected && (
                <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden border border-white/20">
                    <div
                        className="h-full bg-green-500 transition-all duration-100 ease-out"
                        style={{ width: `${Math.min(volume * 100 * 5, 100)}%` }} // Amplify volume for visibility
                    />
                </div>
            )}

            <div className="bg-black/80 backdrop-blur-md rounded-full p-2 pr-6 flex items-center gap-4 shadow-xl border border-white/10 ring-1 ring-white/20">
                <button
                    onClick={toggleCall}
                    disabled={connecting}
                    className={clsx(
                        "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300",
                        connected
                            ? "bg-red-500 hover:bg-red-600 animate-pulse-slow"
                            : "bg-blue-600 hover:bg-blue-500",
                        connecting && "opacity-80 cursor-wait"
                    )}
                >
                    {connecting ? (
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                    ) : connected ? (
                        <Square className="w-5 h-5 fill-current text-white" />
                    ) : (
                        <Mic className="w-6 h-6 text-white" />
                    )}
                </button>

                <div className="flex flex-col">
                    <span className="text-white font-medium text-sm">
                        {connecting ? "Connecting..." : connected ? "Listening" : "Start Planning"}
                    </span>
                    {connected && (
                        <span className="text-xs text-zinc-400 flex items-center gap-1">
                            {isSpeaking ? <Volume2 className="w-3 h-3 text-green-400 animate-pulse" /> : null}
                            {isSpeaking ? "Kabir is speaking" : "Kabir is listening..."}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
