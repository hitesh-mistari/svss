const supabase = require('../config/db');
const matchService = require('../services/matchService');

/**
 * POST /api/matches/swipe
 * Record a swipe action (LIKE, NOPE, SUPERLIKE, BLOCK).
 */
exports.swipe = async (req, res) => {
  try {
    const { targetId, action } = req.body;
    const actorId = req.user.userId;

    if (!targetId || !action) {
      return res.status(400).json({ error: 'targetId and action are required.' });
    }

    const validActions = ['LIKE', 'NOPE', 'SUPERLIKE', 'BLOCK'];
    if (!validActions.includes(action)) {
      return res.status(400).json({ error: `action must be one of: ${validActions.join(', ')}` });
    }

    // Record the swipe
    const { error } = await supabase
      .from('swipes')
      .upsert(
        { actor_id: actorId, target_id: targetId, action },
        { onConflict: 'actor_id,target_id' }
      );

    if (error) throw error;

    // Check for mutual match
    let isMatch = false;
    if (action === 'LIKE' || action === 'SUPERLIKE') {
      isMatch = await matchService.checkMutualMatch(actorId, targetId);
    }

    res.json({ message: 'Swipe recorded.', isMatch });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/matches
 * Get all mutual matches for the current user.
 */
exports.getMatches = async (req, res) => {
  try {
    const matches = await matchService.getMutualMatches(req.user.userId);
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/matches/feed
 * Get profiles the user has NOT yet swiped on.
 */
exports.getFeed = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get IDs the user has already swiped on
    const { data: swipedRows } = await supabase
      .from('swipes')
      .select('target_id')
      .eq('actor_id', userId);

    const swipedIds = (swipedRows || []).map(r => r.target_id);
    swipedIds.push(userId); // Exclude self

    // Get profiles not yet swiped
    let query = supabase.from('profiles').select('*');

    if (swipedIds.length > 0) {
      // Filter out swiped users
      query = query.not('user_id', 'in', `(${swipedIds.join(',')})`);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/matches/liked
 * Get all profiles the user has LIKED.
 */
exports.getLiked = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get all LIKE swipes
    const { data: swipeRows } = await supabase
      .from('swipes')
      .select('target_id')
      .eq('actor_id', userId)
      .eq('action', 'LIKE')
      .order('created_at', { ascending: false });

    if (!swipeRows || swipeRows.length === 0) {
      return res.json([]);
    }

    const likedIds = swipeRows.map(r => r.target_id);

    // Get full profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .in('user_id', likedIds);

    // Preserve order
    const ordered = likedIds
      .map(id => (profiles || []).find(p => p.user_id === id))
      .filter(Boolean);

    res.json(ordered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * DELETE /api/matches/liked/:targetId
 * Remove a like (delete the swipe row).
 */
exports.removeLike = async (req, res) => {
  try {
    const { targetId } = req.params;
    const userId = req.user.userId;

    const { error } = await supabase
      .from('swipes')
      .delete()
      .eq('actor_id', userId)
      .eq('target_id', targetId);

    if (error) throw error;

    res.json({ message: 'Like removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
