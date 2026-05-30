import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

describe("GMStreak", async function () {
  const { viem } = await network.create();
  const publicClient = await viem.getPublicClient();
  const [owner, user1] = await viem.getWalletClients();

  async function deployContract() {
    const gmStreak = await viem.deployContract("GMStreak");
    return { gmStreak };
  }

  it("Should initialize user stats correctly on first GM", async function () {
    const { gmStreak } = await deployContract();
    
    // Initial state
    const initialCanGM = await gmStreak.read.canGM([user1.account.address]);
    assert.equal(initialCanGM, true);
    
    const initialTimeUntil = await gmStreak.read.timeUntilNextGM([user1.account.address]);
    assert.equal(initialTimeUntil, 0n);

    // Perform GM
    const tx = await gmStreak.write.gm({ account: user1.account });
    const block = await publicClient.getBlock();

    // Verify state
    const user = await gmStreak.read.users([user1.account.address]);
    assert.equal(user[0], 1n); // streak
    assert.equal(user[1], 1n); // longestStreak
    assert.equal(user[2], block.timestamp); // lastGM
    assert.equal(user[3], 1n); // totalGM

    const canGMAfter = await gmStreak.read.canGM([user1.account.address]);
    assert.equal(canGMAfter, false);

    const timeUntilAfter = await gmStreak.read.timeUntilNextGM([user1.account.address]);
    assert.ok(timeUntilAfter > 0n && timeUntilAfter <= 24n * 3600n);
  });

  it("Should revert if trying to GM under 24 hours", async function () {
    const { gmStreak } = await deployContract();

    // First GM
    await gmStreak.write.gm({ account: user1.account });

    // Try to GM again immediately
    await assert.rejects(
      gmStreak.write.gm({ account: user1.account }),
      /Already GM'd today/
    );

    // Fast forward 12 hours, should still revert
    await publicClient.request({ method: "evm_increaseTime", params: [12 * 3600] });
    await publicClient.request({ method: "evm_mine" });

    await assert.rejects(
      gmStreak.write.gm({ account: user1.account }),
      /Already GM'd today/
    );
  });

  it("Should increment streak if GM'd within 24-48 hours", async function () {
    const { gmStreak } = await deployContract();

    // Day 1
    await gmStreak.write.gm({ account: user1.account });

    // Fast forward 25 hours (in the 24-48h window)
    await publicClient.request({ method: "evm_increaseTime", params: [25 * 3600] });
    await publicClient.request({ method: "evm_mine" });

    // Day 2 GM
    await gmStreak.write.gm({ account: user1.account });

    const user = await gmStreak.read.users([user1.account.address]);
    assert.equal(user[0], 2n); // streak should be 2
    assert.equal(user[1], 2n); // longestStreak should be 2
    assert.equal(user[3], 2n); // totalGM should be 2
  });

  it("Should reset streak if GM'd after 48 hours", async function () {
    const { gmStreak } = await deployContract();

    // Day 1
    await gmStreak.write.gm({ account: user1.account });

    // Day 2 check-in
    await publicClient.request({ method: "evm_increaseTime", params: [25 * 3600] });
    await publicClient.request({ method: "evm_mine" });
    await gmStreak.write.gm({ account: user1.account });

    // Verify streak is 2
    let user = await gmStreak.read.users([user1.account.address]);
    assert.equal(user[0], 2n);

    // Fast forward 49 hours (missed the window)
    await publicClient.request({ method: "evm_increaseTime", params: [49 * 3600] });
    await publicClient.request({ method: "evm_mine" });

    // Day 4 check-in (should reset streak)
    await gmStreak.write.gm({ account: user1.account });

    user = await gmStreak.read.users([user1.account.address]);
    assert.equal(user[0], 1n); // streak reset to 1
    assert.equal(user[1], 2n); // longestStreak remains 2
    assert.equal(user[3], 3n); // totalGM is 3
  });
});
