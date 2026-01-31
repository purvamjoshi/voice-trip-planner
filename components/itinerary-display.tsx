"use client";

import { MapPin, Clock, Sun, Moon, Utensils, Camera } from "lucide-react";
import { clsx } from "clsx";

export interface ItineraryItem {
    id: string;
    time: string;
    activity: string;
    description: string;
    type: "activity" | "food" | "relax" | "travel";
    location?: string;
}

export interface DayPlan {
    day: number;
    date?: string;
    summary: string;
    items: ItineraryItem[];
}

interface ItineraryDisplayProps {
    plan: DayPlan[] | null;
}

export function ItineraryDisplay({ plan }: ItineraryDisplayProps) {
    if (!plan) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] text-zinc-400 mt-20">
                <MapPin className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-lg">Your itinerary will appear here...</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto space-y-12 pb-32">
            {plan.map((day) => (
                <div key={day.day} className="relative pl-8 border-l-2 border-zinc-100 dark:border-zinc-800">
                    {/* Day Marker */}
                    <div className="absolute -left-[17px] top-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm ring-4 ring-white dark:ring-black">
                        {day.day}
                    </div>

                    <div className="mb-6">
                        <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Day {day.day}</h3>
                        <p className="text-zinc-500">{day.summary}</p>
                    </div>

                    <div className="space-y-6">
                        {day.items.map((item, idx) => (
                            <div key={idx} className="group bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 hover:shadow-md transition-all duration-300">
                                <div className="flex items-start gap-4">
                                    <div className={clsx(
                                        "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                                        item.type === 'food' ? "bg-orange-100 text-orange-600" :
                                            item.type === 'travel' ? "bg-zinc-100 text-zinc-500" :
                                                "bg-blue-100 text-blue-600"
                                    )}>
                                        {item.type === 'food' ? <Utensils size={18} /> :
                                            item.type === 'travel' ? <Clock size={18} /> :
                                                <Camera size={18} />}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-semibold text-zinc-800 dark:text-zinc-200 text-lg">{item.activity}</h4>
                                            <span className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-500">{item.time}</span>
                                        </div>
                                        <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed mb-2">{item.description}</p>
                                        {item.location && (
                                            <div className="flex items-center gap-1.5 text-xs text-blue-500 font-medium">
                                                <MapPin size={12} />
                                                {item.location}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
