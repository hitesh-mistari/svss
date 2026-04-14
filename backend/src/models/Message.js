/**
 * Message model schema reference.
 * Actual tables are managed by Supabase (see /database/schema.sql).
 * 
 * Table: public.chats
 *   id                UUID (PK)
 *   user1_id          TEXT (FK -> profiles.user_id)
 *   user2_id          TEXT (FK -> profiles.user_id)
 *   last_message      TEXT
 *   last_message_time TIMESTAMPTZ
 *   created_at        TIMESTAMPTZ
 *   UNIQUE(user1_id, user2_id)
 * 
 * Table: public.messages
 *   id          UUID (PK)
 *   chat_id     UUID (FK -> chats.id)
 *   sender_id   TEXT (FK -> profiles.user_id)
 *   content     TEXT
 *   is_read     BOOLEAN (default: false)
 *   created_at  TIMESTAMPTZ
 */

module.exports = {
  chatTableName: 'chats',
  messageTableName: 'messages',
  chatFields: ['id', 'user1_id', 'user2_id', 'last_message', 'last_message_time', 'created_at'],
  messageFields: ['id', 'chat_id', 'sender_id', 'content', 'is_read', 'created_at'],
};
