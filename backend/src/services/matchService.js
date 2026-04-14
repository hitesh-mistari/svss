const supabase = require('../config/db');

/**
 * Check if two users have mutually liked each other.
 * If yes, auto-create a chat between them.
 */
exports.checkMutualMatch = async (actorId, targetId) => {
  const { data } = await supabase
    .from('swipes')
    .select('action')
    .eq('actor_id', targetId)
    .eq('target_id', actorId)
    .in('action', ['LIKE', 'SUPERLIKE'])
    .single();

  if (data) {
    // Mutual match! Auto-create chat if it doesn't exist
    const { data: existingChat } = await supabase
      .from('chats')
      .select('id')
      .or(
        `and(user1_id.eq.${actorId},user2_id.eq.${targetId}),and(user1_id.eq.${targetId},user2_id.eq.${actorId})`
      )
      .single();

    if (!existingChat) {
      await supabase.from('chats').insert([
        { user1_id: actorId, user2_id: targetId },
      ]);
    }

    return true;
  }

  return false;
};

/**
 * Get all mutual matches for a user.
 * Returns profile data for each match.
 */
exports.getMutualMatches = async (userId) => {
  // Get all users who liked me
  const { data: likedMe } = await supabase
    .from('swipes')
    .select('actor_id')
    .eq('target_id', userId)
    .in('action', ['LIKE', 'SUPERLIKE']);

  if (!likedMe || likedMe.length === 0) return [];

  const likedMeIds = likedMe.map(r => r.actor_id);

  // Get users I also liked back
  const { data: mutualSwipes } = await supabase
    .from('swipes')
    .select('target_id')
    .eq('actor_id', userId)
    .in('action', ['LIKE', 'SUPERLIKE'])
    .in('target_id', likedMeIds);

  if (!mutualSwipes || mutualSwipes.length === 0) return [];

  const mutualIds = mutualSwipes.map(r => r.target_id);

  // Get full profiles
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .in('user_id', mutualIds);

  return profiles || [];
};
