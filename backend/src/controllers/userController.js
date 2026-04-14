const supabase = require('../config/db');

/**
 * GET /api/users/profiles
 * Fetch all profiles excluding the current user.
 */
exports.getProfiles = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .neq('user_id', req.user.userId);

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/users/profile/:userId
 * Fetch a single user's public profile.
 */
exports.getProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * PUT /api/users/profile
 * Update the current user's profile (upsert).
 */
exports.updateProfile = async (req, res) => {
  try {
    const payload = {
      user_id: req.user.userId,
      ...req.body,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;

    res.json({ message: 'Profile updated.', profile: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/users/settings
 * Fetch the current user's settings.
 */
exports.getSettings = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('user_id', req.user.userId)
      .single();

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * PUT /api/users/settings
 * Update the current user's settings.
 */
exports.updateSettings = async (req, res) => {
  try {
    const payload = {
      user_id: req.user.userId,
      ...req.body,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('settings')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;

    res.json({ message: 'Settings updated.', settings: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
