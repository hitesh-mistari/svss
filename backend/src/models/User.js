/**
 * User model schema reference.
 * Actual table is managed by Supabase (see /database/schema.sql).
 * 
 * Table: public.profiles
 * 
 * Columns:
 *   id          UUID (PK, auto-generated)
 *   user_id     TEXT (unique, from Supabase Auth)
 *   name        TEXT
 *   bio         TEXT
 *   age         INTEGER (default: 18)
 *   location    TEXT
 *   job         TEXT
 *   education   TEXT
 *   looking_for TEXT
 *   why_here    TEXT
 *   height      TEXT
 *   drink       TEXT
 *   speak       TEXT
 *   star_sign   TEXT
 *   religion    TEXT
 *   interests   JSONB (default: [])
 *   image       TEXT
 *   created_at  TIMESTAMPTZ
 *   updated_at  TIMESTAMPTZ
 */

module.exports = {
  tableName: 'profiles',
  fields: [
    'id', 'user_id', 'name', 'bio', 'age', 'location', 'job',
    'education', 'looking_for', 'why_here', 'height', 'drink',
    'speak', 'star_sign', 'religion', 'interests', 'image',
    'created_at', 'updated_at',
  ],
};
