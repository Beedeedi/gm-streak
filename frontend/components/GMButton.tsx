"use client";

import React, { useState } from "react";
import { useAccount, useWriteContract } from "wagmi";
import { useWriteContracts, useCapabilities } from "wagmi/experimental";

import { Flame, Sparkles, Loader2, ShieldCheck, HelpCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract";

interface GMButtonProps {
  canUserGM: boolean;
  streak: number;
  onSuccess?: () => void;
}

export default function GMButton({ canUserGM, streak, onSuccess }: GMButtonProps) {
  const { isConnected, address } = useAccount();
  const [isPendingLocal, setIsPendingLocal] = useState(false);

  // Wagmi hooks for contract write
  // 1. Standard write contract hook
  const { writeContractAsync: writeStandardTx } = useWriteContract();

  // 2. Sponsored contract write hook (EIP-5792)
  const { writeContractsAsync: writeSponsoredTx } = useWriteContracts();

  // 3. Check wallet capabilities for paymaster service
  const { data: capabilities } = useCapabilities({ account: address });

  // Determine if paymaster is supported by the connected wallet on Sepolia (chain 84532)
  const hasPaymasterCapability = React.useMemo(() => {
    if (!capabilities) return false;
    const sepoliaCaps = capabilities[84532];
    return !!(sepoliaCaps && sepoliaCaps.paymasterService?.supported);
  }, [capabilities]);

  const triggerConfetti = () => {
    // Blast confetti!
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const handleGM = async () => {
    if (!isConnected) return;
    setIsPendingLocal(true);

    try {
      if (hasPaymasterCapability) {
        // Execute gasless sponsored transaction via Paymaster Proxy
        await writeSponsoredTx({
          contracts: [
            {
              address: CONTRACT_ADDRESS,
              abi: CONTRACT_ABI as any,
              functionName: "gm",
            },
          ],
          capabilities: {
            paymasterService: {
              url: "/api/paymaster", // Next.js backend proxy
            },
          },
        });
      } else {
        // Fallback: regular user-funded transaction
        await writeStandardTx({
          address: CONTRACT_ADDRESS,
          abi: CONTRACT_ABI as any,
          functionName: "gm",
        });
      }

      // Trigger visual rewards
      triggerConfetti();
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error("Failed to check-in GM:", err);
    } finally {
      setIsPendingLocal(false);
    }
  };

  // Determine button state and label
  let buttonLabel = "Say GM";
  let buttonIcon = <Flame className="h-10 w-10 text-white" />;
  let buttonDisabled = false;

  if (!isConnected) {
    buttonLabel = "Connect Wallet";
    buttonIcon = <Sparkles className="h-10 w-10 text-yellow-400" />;
    buttonDisabled = true;
  } else if (isPendingLocal) {
    buttonLabel = "Checking in...";
    buttonIcon = <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />;
    buttonDisabled = true;
  } else if (!canUserGM) {
    buttonLabel = "Already GM'd Today";
    buttonIcon = <Flame className="h-10 w-10 text-gray-500" />;
    buttonDisabled = true;
  }

  // Adjust fire intensity styling based on streak
  const getFlameClass = () => {
    if (!canUserGM) return "text-gray-600 scale-95 opacity-60";
    if (streak === 0) return "text-[#ff5100]/60 scale-100";
    if (streak < 5) return "text-[#ff5100] scale-105 fire-glow";
    return "text-[#ff2a00] scale-110 fire-glow";
  };

  return (
    <div className="flex flex-col items-center my-8">
      {/* Wallet Capability Badge */}
      {isConnected && (
        <div className="flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
          {hasPaymasterCapability ? (
            <>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">
                Gas Sponsored by Coinbase
              </span>
            </>
          ) : (
            <>
              <HelpCircle className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400">
                Gas Paid by User (No Smart Wallet)
              </span>
            </>
          )}
        </div>
      )}

      {/* Pulsing button container */}
      <div className="relative">
        {isConnected && canUserGM && !isPendingLocal && (
          <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse" />
        )}
        <button
          onClick={handleGM}
          disabled={buttonDisabled}
          className={`relative z-10 w-44 h-44 rounded-full flex flex-col items-center justify-center border-4 font-extrabold text-lg transition-all duration-300 ${
            buttonDisabled
              ? "bg-[#161726]/80 border-white/5 text-[#8a8d9f] cursor-not-allowed"
              : "bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 border-white/20 text-white pulse-glow-button ring-pulse cursor-pointer active:scale-95"
          }`}
        >
          <div className={getFlameClass()}>{buttonIcon}</div>
          <span className="mt-3 uppercase tracking-wider text-sm">{buttonLabel}</span>
        </button>
      </div>

      {streak > 0 && isConnected && (
        <p className="mt-4 text-sm text-[#8a8d9f] font-semibold">
          🔥 Keeping up a <span className="text-[#ff5100] font-extrabold">{streak} day</span> streak!
        </p>
      )}
    </div>
  );
}
