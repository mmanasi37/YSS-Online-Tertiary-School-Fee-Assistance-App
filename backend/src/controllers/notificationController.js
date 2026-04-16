const { getDb } = require('../database/db');

function getMyNotifications(req, res) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT id, title, message, type, is_read, created_at
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 50
  `).all(req.user.id);
  res.json(rows);
}

function markRead(req, res) {
  const db = getDb();
  db.prepare(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?'
  ).run(req.params.id, req.user.id);
  res.json({ message: 'Marked as read' });
}

function markAllRead(req, res) {
  const db = getDb();
  db.prepare(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ?'
  ).run(req.user.id);
  res.json({ message: 'All marked as read' });
}

module.exports = { getMyNotifications, markRead, markAllRead };
