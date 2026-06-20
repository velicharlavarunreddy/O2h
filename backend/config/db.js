const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '123456'
};

let pool;

async function initializeDatabase() {
  try {
    // 1. Create connection without database to ensure it exists
    const tempConnection = await mysql.createConnection(dbConfig);
    const dbName = process.env.DB_NAME || 'task_manager';
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await tempConnection.end();

    // 2. Create the connection pool with database specified
    pool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`Database pool created for database: ${dbName}`);

    // 3. Create tables if they do not exist
    await createTables();
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

async function createTables() {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `;

  const createTasksTable = `
    CREATE TABLE IF NOT EXISTS tasks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(50) DEFAULT 'Pending',
      user_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;
  `;

  try {
    await pool.query(createUsersTable);
    console.log('Users table checked/created.');
    await pool.query(createTasksTable);
    console.log('Tasks table checked/created.');

    // Seed default student user
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', ['student']);
    let userId;
    if (users.length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      const [insertResult] = await pool.query(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        ['student', hashedPassword]
      );
      userId = insertResult.insertId;
      console.log('Default user "student" seeded.');
    } else {
      userId = users[0].id;
    }

    // Seed default tasks if empty for this user
    const [tasksCount] = await pool.query('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?', [userId]);
    if (tasksCount[0].count === 0) {
      await pool.query(
        `INSERT INTO tasks (title, description, status, user_id) VALUES 
         ('Study React Hooks', 'Learn how useState and useEffect hooks work to handle state changes in functional components.', 'Pending', ?),
         ('MySQL Join Practice', 'Review INNER, LEFT, RIGHT, and FULL OUTER joins syntax with real examples.', 'In Progress', ?),
         ('Prepare JWT Auth Notes', 'Draft documentation explaining stateless JWT authorization flow in Node.js.', 'Completed', ?),
         ('Revise DSA Algorithms', 'Review binary search and merge sort algorithms complexity and write Javascript implementation.', 'Pending', ?);`,
        [userId, userId, userId, userId]
      );
      console.log('Sample study tasks seeded.');
    }
  } catch (error) {
    console.error('Error creating database tables or seeding data:', error);
    throw error;
  }
}

// Initialize on require/startup
const initPromise = initializeDatabase();

module.exports = {
  query: async (sql, params) => {
    await initPromise;
    return pool.query(sql, params);
  },
  pool,
  initPromise
};
