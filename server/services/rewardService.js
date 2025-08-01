const RewardLog = require('../models/RewardLog');
const User = require('../models/User');

const awardPoints = async (userId, points, action, offerId = null) => {
  try {
    // Create reward log entry
    const rewardLog = new RewardLog({
      user: userId,
      offer: offerId,
      action,
      pointsAwarded: points,
      description: getActionDescription(action, points)
    });
    
    await rewardLog.save();
    
    // Update user points
    await User.findByIdAndUpdate(userId, {
      $inc: { points: points }
    });
    
    console.log(`💰 Awarded ${points} points to user ${userId} for ${action}`);
    
    return rewardLog;
  } catch (error) {
    console.error('Award points failed:', error);
    throw error;
  }
};

const getActionDescription = (action, points) => {
  const descriptions = {
    'offer_verified': `Earned ${points} points for verified offer`,
    'buyer_match': `Earned ${points} points for buyer match`,
    'streak_bonus': `Earned ${points} points streak bonus`,
    'penalty': `Deducted ${Math.abs(points)} points for policy violation`
  };
  
  return descriptions[action] || `${points} points for ${action}`;
};

module.exports = {
  awardPoints
};
