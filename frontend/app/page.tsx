"use client";

import React, { useEffect } from "react";
import { useAccount, useReadContract } from "wagmi";
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import {
  Address,
  Avatar,
  Name,
  Identity,
  EthBalance,
} from "@coinbase/onchainkit/identity";
import { Flame, Sparkles, Share2, Users, Layers, ExternalLink } from "lucide-react";
import StatsCard from "@/components/StatsCard";
import Countdown from "@/components/Countdown";
import GMButton from "@/components/GMButton";
import Leaderboard from "@/components/Leaderboard";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";

export default function Home() {
  const { address, isConnected } = useAccount();

  // 1. Fetch user status details
  const { data: userStats, refetch: refetchUser } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getUser",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // 2. Fetch check-in availability
  const { data: canUserGM, refetch: refetchCanGM } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "canGM",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // 3. Fetch countdown timer seconds
  const { data: timeUntil, refetch: refetchTime } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "timeUntilNextGM",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  // 4. Fetch global statistics
  const { data: totalUsers, refetch: refetchTotalUsers } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "totalUsersCount",
  });

  const { data: totalGMs, refetch: refetchTotalGMs } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "totalGMsCount",
  });

  const refreshAllData = () => {
    if (address) {
      refetchUser();
      refetchCanGM();
      refetchTime();
    }
    refetchTotalUsers();
    refetchTotalGMs();
  };

  // Automatically refresh when address changes
  useEffect(() => {
    refreshAllData();
  }, [address]);

  // Decode userStats struct object
  const streak = userStats ? Number(userStats.streak) : 0;
  const longestStreak = userStats ? Number(userStats.longestStreak) : 0;
  const totalGMsCount = userStats ? Number(userStats.totalGM) : 0;
  const timeRemainingSeconds = timeUntil ? Number(timeUntil) : 0;


  // Social Sharing
  const handleShare = (platform: "x" | "warpcast") => {
    const text = `Day 🔥${streak} streak on GM Streak App on @base — who is keeping up? Check in daily, transactions are sponsored!`;
    const url = "https://gm-streak.vercel.app/";
    const encodedText = encodeURIComponent(text);
    const encodedUrl = encodeURIComponent(url);

    let shareUrl = "";
    if (platform === "x") {
      shareUrl = `https://x.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
    } else if (platform === "warpcast") {
      shareUrl = `https://warpcast.com/~/compose?text=${encodedText}&embeds[]=${encodedUrl}`;
    }
    window.open(shareUrl, "_blank");
  };

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-radial from-[#121324] via-[#090a10] to-[#040407]">
      {/* Mesh Glow Background */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-indigo-500 to-pink-500 p-2 rounded-xl border border-white/10 shadow-lg">
            <Flame className="h-6 w-6 text-white fire-glow" />
          </div>
          <span className="font-extrabold text-xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-indigo-300 tracking-wider">
            GM STREAK
          </span>
        </div>

        <Wallet>
          <ConnectWallet className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-indigo-500/20 cursor-pointer">
            <Avatar className="h-6 w-6 mr-2" />
            <Name />
          </ConnectWallet>
          <WalletDropdown>
            <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
              <Avatar />
              <Name />
              <Address />
              <EthBalance />
            </Identity>
            <WalletDropdownDisconnect className="hover:bg-red-500/10 hover:text-red-400 font-semibold" />
          </WalletDropdown>
        </Wallet>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-5xl mx-auto px-6 py-8 flex flex-col items-center justify-center z-10">
        {!isConnected ? (
          /* Landing Screen */
          <div className="text-center max-w-2xl py-12 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-6 animate-pulse">
              <Sparkles className="h-3.5 w-3.5" /> Sponsored Daily Check-in on Base
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-6 leading-tight">
              Keep the Flame Burning.
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                Say GM Daily on Base.
              </span>
            </h1>
            
            <p className="text-md md:text-lg text-[#8a8d9f] mb-8 font-medium leading-relaxed">
              Connect your Coinbase Smart Wallet to claim gas-sponsored check-ins. Keep your streak alive, climb the leaderboard, and claim onchain reputation.
            </p>

            <Wallet>
              <ConnectWallet className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-lg rounded-2xl transition-all shadow-xl hover:shadow-indigo-500/25 flex items-center gap-3 cursor-pointer">
                <Avatar className="h-6 w-6" />
                <span>Start Your Streak</span>
              </ConnectWallet>
            </Wallet>

            {/* Global Stats Pill */}
            <div className="flex flex-wrap justify-center gap-4 mt-12 w-full">
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10">
                <Users className="h-5 w-5 text-indigo-400" />
                <span className="text-sm font-semibold text-[#8a8d9f]">
                  Active GMers: <span className="text-white font-extrabold">{totalUsers ? Number(totalUsers) : 0}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10">
                <Layers className="h-5 w-5 text-pink-400" />
                <span className="text-sm font-semibold text-[#8a8d9f]">
                  Total Check-ins: <span className="text-white font-extrabold">{totalGMs ? Number(totalGMs) : 0}</span>
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Logged In Dashboard */
          <div className="w-full flex flex-col items-center animate-fade-in">
            {/* Core Interaction Block */}
            <GMButton
              canUserGM={!!canUserGM}
              streak={streak}
              onSuccess={refreshAllData}
            />

            {/* Cooldown Timer */}
            {!canUserGM && timeRemainingSeconds > 0 && (
              <Countdown
                initialSeconds={timeRemainingSeconds}
                onComplete={refreshAllData}
              />
            )}

            {/* Stats display */}
            <StatsCard
              currentStreak={streak}
              longestStreak={longestStreak}
              totalGMs={totalGMsCount}
            />

            {/* Sharing Block */}
            {streak > 0 && (
              <div className="glass-panel border-white/5 p-6 w-full max-w-xl mx-auto my-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <h4 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                    <Share2 className="h-4 w-4 text-indigo-400" /> Share Your Streak
                  </h4>
                  <p className="text-xs text-[#8a8d9f] mt-1">Let everyone know you did your GM today!</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleShare("warpcast")}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    Warpcast
                  </button>
                  <button
                    onClick={() => handleShare("x")}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    Share on X
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Global Leaderboard Section */}
        <Leaderboard />
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 z-20">
        <span className="text-xs text-[#8a8d9f]">
          GM STREAK © 2026 — Built on Base Sepolia.
        </span>
        <div className="flex items-center gap-6">
          <a
            href={`https://sepolia.basescan.org/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#8a8d9f] hover:text-indigo-400 transition-colors inline-flex items-center gap-1"
          >
            Smart Contract <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
