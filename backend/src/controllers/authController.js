const supabase = require('../config/db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'curator_default_secret';

/**
 * POST /api/auth/signup
 * Register a new user with email + password via Supabase Auth,
 * then auto-create a profile and settings row.
 */
exports.signup = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const userId = data.user.id;

    // Auto-create profile + settings rows
    await supabase.from('profiles').insert([
      { user_id: userId, name: 'Curator User', bio: 'Just joined Curator!' }
    ]);
    await supabase.from('settings').insert([{ user_id: userId }]);

    // Generate JWT
    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      userId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/auth/login
 * Authenticate user with email + password.
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    const userId = data.user.id;
    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '30d' });

    res.json({
      message: 'Login successful.',
      token,
      userId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/auth/me
 * Return the currently authenticated user's profile.
 */
exports.me = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', req.user.userId)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
