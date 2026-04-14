const supabase = require('../config/db');

/**
 * GET /api/chats
 * Get all chat threads for the current user.
 */
exports.getChats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data, error } = await supabase
      .from('chats')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('last_message_time', { ascending: false });

    if (error) throw error;

    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * GET /api/chats/:chatId/messages
 * Get all messages in a specific chat.
 */
exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/chats/:chatId/messages
 * Send a new message in a chat.
 */
exports.sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content } = req.body;
    const senderId = req.user.userId;

    if (!content) {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    // Insert message
    const { data: message, error: msgError } = await supabase
      .from('messages')
      .insert([{ chat_id: chatId, sender_id: senderId, content }])
      .select()
      .single();

    if (msgError) throw msgError;

    // Update chat's last message
    await supabase
      .from('chats')
      .update({
        last_message: content,
        last_message_time: new Date().toISOString(),
      })
      .eq('id', chatId);

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/chats
 * Create a new chat between two users (typically after a match).
 */
exports.createChat = async (req, res) => {
  try {
    const { otherUserId } = req.body;
    const userId = req.user.userId;

    if (!otherUserId) {
      return res.status(400).json({ error: 'otherUserId is required.' });
    }

    // Check if chat already exists
    const { data: existing } = await supabase
      .from('chats')
      .select('*')
      .or(
        `and(user1_id.eq.${userId},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${userId})`
      )
      .single();

    if (existing) {
      return res.json({ message: 'Chat already exists.', chat: existing });
    }

    const { data, error } = await supabase
      .from('chats')
      .insert([{ user1_id: userId, user2_id: otherUserId }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
