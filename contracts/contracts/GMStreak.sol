// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract GMStreak {
    struct User {
        uint256 streak;
        uint256 longestStreak;
        uint256 lastGM;
        uint256 totalGM;
    }

    mapping(address => User) public users;
    
    // Global stats
    uint256 public totalUsersCount;
    uint256 public totalGMsCount;

    event GM(address indexed user, uint256 streak);

    function gm() external {
        User storage user = users[msg.sender];
        uint256 lastTimestamp = user.lastGM;
        
        if (lastTimestamp == 0) {
            // First check-in
            user.streak = 1;
            user.longestStreak = 1;
            user.lastGM = block.timestamp;
            user.totalGM = 1;
            totalUsersCount++;
            totalGMsCount++;
            emit GM(msg.sender, 1);
        } else {
            uint256 elapsed = block.timestamp - lastTimestamp;
            require(elapsed >= 24 hours, "Already GM'd today");

            if (elapsed <= 48 hours) {
                // Check-in keeps the streak
                user.streak += 1;
                if (user.streak > user.longestStreak) {
                    user.longestStreak = user.streak;
                }
            } else {
                // Streak resets
                user.streak = 1;
            }
            
            user.lastGM = block.timestamp;
            user.totalGM += 1;
            totalGMsCount++;
            
            emit GM(msg.sender, user.streak);
        }
    }

    function getUser(address _addr) external view returns (User memory) {
        return users[_addr];
    }

    function canGM(address _addr) external view returns (bool) {
        User memory user = users[_addr];
        if (user.lastGM == 0) {
            return true;
        }
        return (block.timestamp - user.lastGM >= 24 hours);
    }

    function timeUntilNextGM(address _addr) external view returns (uint256) {
        User memory user = users[_addr];
        if (user.lastGM == 0) {
            return 0;
        }
        uint256 elapsed = block.timestamp - user.lastGM;
        if (elapsed >= 24 hours) {
            return 0;
        }
        return 24 hours - elapsed;
    }
}
