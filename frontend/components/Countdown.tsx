import React, { useEffect, useState } from "react";
import { Clock, Play } from "lucide-react";

interface CountdownProps {
  initialSeconds: number; // Seconds remaining until next GM
  onComplete?: () => void;
}

export default function Countdown({ initialSeconds, onComplete }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);

  useEffect(() => {
    setTimeLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (onComplete) onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onComplete]);

  // Format seconds to HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      hours: String(hours).padStart(2, "0"),
      minutes: String(minutes).padStart(2, "0"),
      seconds: String(seconds).padStart(2, "0"),
    };
  };

  const timeParts = formatTime(timeLeft);

  // Total daily seconds = 24 * 3600 = 86400
  // Radial progress offset calculation
  const totalDuration = 86400; 
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  if (timeLeft <= 0) {
    return (
      <div className="glass-panel border-green-500/20 bg-green-500/5 p-6 max-w-md mx-auto my-6 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center p-3 bg-green-500/10 rounded-full border border-green-500/20 mb-3 text-green-400">
          <Play className="h-6 w-6 animate-pulse" />
        </div>
        <h3 className="text-lg font-bold text-green-400">GM Window is OPEN!</h3>
        <p className="text-sm text-gray-400 mt-1">Claim your check-in now to continue your daily streak.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel border-indigo-500/20 p-8 max-w-md mx-auto my-6 flex flex-col items-center">
      {/* Circular Progress Indicator */}
      <div className="relative flex items-center justify-center mb-6">
        <svg className="w-36 h-36 transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-white/5"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-indigo-500 transition-all duration-1000 ease-linear"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        {/* Centered Icon */}
        <div className="absolute text-indigo-400 shadow-lg">
          <Clock className="h-10 w-10 animate-pulse" />
        </div>
      </div>

      <span className="text-xs font-bold text-[#8a8d9f] uppercase tracking-widest mb-2">
        Next Check-in Available In
      </span>

      {/* Countdown timer values */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center">
          <span className="text-3xl font-extrabold text-white font-mono">{timeParts.hours}</span>
          <span className="text-[10px] font-bold text-gray-500 uppercase mt-1">Hrs</span>
        </div>
        <span className="text-2xl font-extrabold text-indigo-500/60 pb-5">:</span>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-extrabold text-white font-mono">{timeParts.minutes}</span>
          <span className="text-[10px] font-bold text-gray-500 uppercase mt-1">Mins</span>
        </div>
        <span className="text-2xl font-extrabold text-indigo-500/60 pb-5">:</span>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-extrabold text-white font-mono">{timeParts.seconds}</span>
          <span className="text-[10px] font-bold text-gray-500 uppercase mt-1">Secs</span>
        </div>
      </div>
    </div>
  );
}
