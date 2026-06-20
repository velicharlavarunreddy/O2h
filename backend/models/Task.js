const db = require('../config/db');

class Task {
  static async getTasks(userId, { q, status, sortBy = 'created_at', order = 'DESC', page = 1, limit = 6 }) {
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    // Status filter
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    // Search query
    if (q) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      const searchWildcard = `%${q}%`;
      params.push(searchWildcard, searchWildcard);
    }

    // Sorting (validate to prevent SQL injection)
    const validSortFields = ['created_at', 'title', 'status'];
    const validOrder = ['ASC', 'DESC'];

    const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const actualOrder = validOrder.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    // Count query for pagination meta
    let countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countRows] = await db.query(countSql, params);
    const totalItems = countRows[0].total;

    // Apply sorting
    sql += ` ORDER BY ${actualSortBy} ${actualOrder}`;

    // Apply pagination
    const parsedPage = parseInt(page) || 1;
    const parsedLimit = parseInt(limit) || 6;
    const offset = (parsedPage - 1) * parsedLimit;

    sql += ' LIMIT ? OFFSET ?';
    params.push(parsedLimit, offset);

    const [rows] = await db.query(sql, params);

    return {
      tasks: rows,
      pagination: {
        total: totalItems,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(totalItems / parsedLimit)
      }
    };
  }

  static async findById(id, userId) {
    const [rows] = await db.query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0] || null;
  }

  static async create({ title, description, status, userId }) {
    const taskStatus = status || 'Pending';
    const [result] = await db.query(
      'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
      [title, description, taskStatus, userId]
    );
    return { id: result.insertId, title, description, status: taskStatus, user_id: userId };
  }

  static async updateStatus(id, userId, status) {
    const [result] = await db.query(
      'UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?',
      [status, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const [result] = await db.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  }

  static async getStats(userId) {
    const [rows] = await db.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed
       FROM tasks WHERE user_id = ?`,
      [userId]
    );

    const stats = rows[0];
    return {
      total: stats.total || 0,
      pending: stats.pending || 0,
      inProgress: stats.inProgress || 0,
      completed: stats.completed || 0
    };
  }
}

module.exports = Task;
