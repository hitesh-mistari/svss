/**
 * Match/Swipe model schema reference.
 * Actual table is managed by Supabase (see /database/schema.sql).
 * 
 * Table: public.swipes
 * 
 * Columns:
 *   id          UUID (PK, auto-generated)
 *   actor_id    TEXT (FK -> profiles.user_id)
 *   target_id   TEXT (FK -> profiles.user_id)
 *   action      TEXT ('LIKE' | 'NOPE' | 'SUPERLIKE' | 'BLOCK')
 *   created_at  TIMESTAMPTZ
 *   UNIQUE(actor_id, target_id)
 */

module.exports = {
  tableName: 'swipes',
  actions: ['LIKE', 'NOPE', 'SUPERLIKE', 'BLOCK'],
  fields: ['id', 'actor_id', 'target_id', 'action', 'created_at'],
};
