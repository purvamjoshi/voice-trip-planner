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

    // "isSpeaking" in Vapi SDK usually means the USER is speaking (VAD triggered)
    const [isUserSpeaking, setIsUserSpeaking] = useState(false);
    const [aiState, setAiState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');

    const [volume, setVolume] = useState(0);

    const vapiRef = useRef<Vapi | null>(null);

    // Refs to keep latest callbacks without triggering re-effects
    const onTranscriptRef = useRef(onTranscript);
    const onItineraryUpdateRef = useRef(onItineraryUpdate);

    useEffect(() => {
        onTranscriptRef.current = onTranscript;
        onItineraryUpdateRef.current = onItineraryUpdate;
    });

    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const vapi = new Vapi(VAPI_PUBLIC_KEY);
        vapiRef.current = vapi;

        vapi.on("error", (e) => {
            console.error("Vapi Error:", e);
            setErrorMsg("Connection Error");
            setConnected(false);
            setConnecting(false);
        });

        vapi.on("call-start", () => {
            console.log("Call started");
            setConnecting(false);
            setConnected(true);
            setAiState('listening');
        });

        vapi.on("call-end", () => {
            console.log("Call ended");
            setConnected(false);
            setIsUserSpeaking(false);
            setAiState('idle');
            setVolume(0);
        });

        // VAD: User started talking
        vapi.on("speech-start", () => {
            console.log("User started speaking");
            setIsUserSpeaking(true);
            setAiState('listening');
        });

        // VAD: User finished talking
        vapi.on("speech-end", () => {
            console.log("User stopped speaking");
            setIsUserSpeaking(false);
            setAiState('thinking');
        });

        vapi.on("volume-level", (level) => {
            setVolume(level);
        });

        vapi.on("message", (message) => {
            // Log for debugging
            if (message.type === "transcript") {
                // console.log("Transcript:", message.transcriptType, message.transcript);
            }

            if (message.type === "transcript" && message.transcriptType === "final") {
                onTranscriptRef.current?.(message.role === "assistant" ? "ai" : "user", message.transcript);

                // If assistant finished a sentence, they are likely speaking or done speaking
                if (message.role === "assistant") {
                    setAiState('speaking');
                    // Reset to listening after a delay or waiting for user input
                    setTimeout(() => setAiState('listening'), 3000);
                }
            }

            if (message.type === "function-call" && message.functionCall.name === "update_itinerary") {
                setAiState('thinking'); // Tool call implies processing
                const params = message.functionCall.parameters;
                if (params && params.itinerary) {
                    onItineraryUpdateRef.current?.(params.itinerary);
                }
            }
        });

        return () => {
            vapi.stop();
        };
    }, []);

    const toggleCall = async () => {
        setErrorMsg(null);
        if (connected) {
            vapiRef.current?.stop();
        } else {
            setConnecting(true);
            try {
                // Check if mic is available first (basic check)
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach(t => t.stop()); // Close immediately, just checking permission

                await vapiRef.current?.start(ASSISTANT_ID);
            } catch (err) {
                console.error("Failed to start Vapi", err);
                setConnecting(false);
                setErrorMsg("Mic Access Denied or API Error");
            }
        }
    };

    // Helper to determine status text
    const getStatusText = () => {
        if (errorMsg) return errorMsg;
        if (connecting) return "Connecting...";
        if (!connected) return "Start Planning";

        if (isUserSpeaking) return "Listening to you...";
        if (aiState === 'thinking') return "Kabir is thinking...";
        if (aiState === 'speaking') return "Kabir is speaking...";

        return "Kabir is listening...";
    };

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">

            {/* Volume / Activity Visualizer */}
            {connected && (
                <div className="flex items-center gap-1 h-4">
                    {/* Only show bar if user is speaking or volume is significant */}
                    {volume > 0.01 && (
                        <div className="w-32 h-1 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className={clsx(
                                    "h-full transition-all duration-75 ease-out",
                                    isUserSpeaking ? "bg-green-500" : "bg-blue-500" // Green for user, Blue for echo/noise
                                )}
                                style={{ width: `${Math.min(volume * 100 * 3, 100)}%` }}
                            />
                        </div>
                    )}
                </div>
            )}

            <div className={clsx(
                "backdrop-blur-md rounded-full p-2 pr-6 flex items-center gap-4 shadow-xl border transition-all duration-300",
                isUserSpeaking ? "bg-green-950/80 border-green-500/50 ring-1 ring-green-500/30" : "bg-black/80 border-white/10 ring-1 ring-white/20"
            )}>
                <button
                    onClick={toggleCall}
                    disabled={connecting}
                    className={clsx(
                        "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300",
                        connected
                            ? "bg-red-500 hover:bg-red-600"
                            : "bg-blue-600 hover:bg-blue-500",
                        connecting && "opacity-80 cursor-wait",
                        isUserSpeaking && "animate-pulse"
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
                    <span className={clsx(
                        "font-medium text-sm transition-colors",
                        errorMsg ? "text-red-400" : isUserSpeaking ? "text-green-400" : "text-white"
                    )}>
                        {getStatusText()}
                    </span>
                    {connected && (
                        <span className="text-xs text-zinc-400">
                            {aiState === 'speaking' ? "Speaking..." : "Mic active"}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
