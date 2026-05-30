"use client";

import React, { useEffect, useState } from "react";
import { Award, Flame, RefreshCw, ExternalLink } from "lucide-react";
import { fetchLeaderboard, LeaderboardEntry } from "@/lib/events";

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    const data = await fetchLeaderboard();
    setEntries(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Shorten eth address for display
  const truncateAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <span className="flex items-center justify-center h-6 w-6 rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs font-bold font-mono">1</span>;
      case 2:
        return <span className="flex items-center justify-center h-6 w-6 rounded-full bg-gray-300/20 text-gray-300 border border-gray-300/30 text-xs font-bold font-mono">2</span>;
      case 3:
        return <span className="flex items-center justify-center h-6 w-6 rounded-full bg-amber-700/20 text-amber-600 border border-amber-700/30 text-xs font-bold font-mono">3</span>;
      default:
        return <span className="text-gray-500 font-medium font-mono text-sm pl-2">{rank}</span>;
    }
  };

  return (
    <div className="glass-panel border-white/5 p-6 w-full max-w-xl mx-auto my-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Award className="h-6 w-6 text-indigo-400" />
          <h3 className="text-lg font-bold text-white tracking-wide">Top Streaks</h3>
        </div>
        <button
          onClick={loadData}
          disabled={isLoading}
          className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-[#8a8d9f] hover:text-white disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-indigo-400" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3 py-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-8 text-[#8a8d9f]">
          <Flame className="h-10 w-10 text-gray-600 mx-auto mb-2 opacity-50" />
          <span className="text-sm font-semibold">No GM events found yet.</span>
          <p className="text-xs text-gray-500 mt-1">Be the first to start a streak today!</p>
        </div>
      ) : (
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs font-bold text-[#8a8d9f] uppercase tracking-wider">
                <th className="pb-3 w-16">Rank</th>
                <th className="pb-3">User</th>
                <th className="pb-3 text-center">Total GMs</th>
                <th className="pb-3 text-right">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {entries.map((entry, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors group">
                  <td className="py-3.5 align-middle">{getRankBadge(idx + 1)}</td>
                  <td className="py-3.5 align-middle font-medium text-gray-300">
                    <a
                      href={`https://sepolia.basescan.org/address/${entry.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
                    >
                      {truncateAddress(entry.address)}
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </td>
                  <td className="py-3.5 align-middle text-center font-semibold text-gray-400">
                    {entry.totalGMs}
                  </td>
                  <td className="py-3.5 align-middle text-right font-extrabold text-white">
                    <div className="inline-flex items-center gap-1.5">
                      {entry.streak}
                      <Flame className="h-4 w-4 text-[#ff5100]" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
