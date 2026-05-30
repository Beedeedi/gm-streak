import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const GMStreakModule = buildModule("GMStreakModule", (m) => {
  const gmStreak = m.contract("GMStreak");

  return { gmStreak };
});

export default GMStreakModule;
