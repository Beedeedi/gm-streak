import React from "react";
import { Flame, Trophy, Calendar } from "lucide-react";

interface StatsCardProps {
  currentStreak: number;
  longestStreak: number;
  totalGMs: number;
  isLoading?: boolean;
}

export default function StatsCard({
  currentStreak,
  longestStreak,
  totalGMs,
  isLoading = false,
}: StatsCardProps) {
  const statItems = [
    {
      label: "Current Streak",
      value: currentStreak,
      icon: <Flame className={`h-8 w-8 ${currentStreak > 0 ? "text-[#ff5100] fire-glow" : "text-gray-500"}`} />,
      unit: "days",
      gradient: "from-orange-500/20 to-red-500/20 border-orange-500/30",
    },
    {
      label: "Longest Streak",
      value: longestStreak,
      icon: <Trophy className="h-8 w-8 text-yellow-400" />,
      unit: "days",
      gradient: "from-yellow-500/20 to-amber-600/20 border-yellow-500/30",
    },
    {
      label: "Total GMs",
      value: totalGMs,
      icon: <Calendar className="h-8 w-8 text-indigo-400" />,
      unit: "check-ins",
      gradient: "from-indigo-500/20 to-purple-600/20 border-indigo-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mx-auto my-6">
      {statItems.map((item, idx) => (
        <div
          key={idx}
          className={`glass-panel border-2 ${item.gradient} p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.02] flex items-center justify-between`}
        >
          {/* Subtle overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-br opacity-5 pointer-events-none" />
          
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-[#8a8d9f] uppercase tracking-wider">
              {item.label}
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-extrabold text-white tracking-tight">
                {isLoading ? (
                  <span className="inline-block w-12 h-8 bg-white/10 animate-pulse rounded" />
                ) : (
                  item.value
                )}
              </span>
              <span className="text-sm font-medium text-[#8a8d9f]">{item.unit}</span>
            </div>
          </div>
          
          <div className="bg-white/5 p-3 rounded-2xl border border-white/10 shadow-inner flex items-center justify-center">
            {item.icon}
          </div>
        </div>
      ))}
    </div>
  );
}
