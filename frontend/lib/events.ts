import { createPublicClient, http, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";
import { CONTRACT_ADDRESS } from "./contract";

export interface LeaderboardEntry {
  address: string;
  streak: number;
  totalGMs: number;
}

const DEPLOY_BLOCK = 41722000n; // Start block close to deployment for fast fetching

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const publicClient = createPublicClient({
      chain: baseSepolia,
      transport: http("https://sepolia.base.org"),
    });

    const logs = await publicClient.getLogs({
      address: CONTRACT_ADDRESS,
      event: parseAbiItem("event GM(address indexed user, uint256 streak)"),
      fromBlock: DEPLOY_BLOCK,
    });

    // Map to aggregate data
    const userStats: Record<string, { streak: number; totalGMs: number }> = {};

    for (const log of logs) {
      const userAddress = log.args.user;
      const streakVal = log.args.streak;

      if (!userAddress || streakVal === undefined) continue;

      const addressStr = String(userAddress);
      const streakNum = Number(streakVal);

      if (!userStats[addressStr]) {
        userStats[addressStr] = {
          streak: streakNum,
          totalGMs: 1,
        };
      } else {
        userStats[addressStr].streak = Math.max(userStats[addressStr].streak, streakNum);
        userStats[addressStr].totalGMs += 1;
      }
    }

    // Convert map to array and sort descending by streak
    const leaderboard = Object.entries(userStats).map(([address, stats]) => ({
      address,
      streak: stats.streak,
      totalGMs: stats.totalGMs,
    }));

    return leaderboard.sort((a, b) => b.streak - a.streak);
  } catch (error) {
    console.error("Error fetching leaderboard logs:", error);
    return [];
  }
}
