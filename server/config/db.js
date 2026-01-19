const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

let db;

const connectDB = async () => {
    if (db) return db;
    db = await open({
        filename: './kanban.db',
        driver: sqlite3.Database
    });
    
    // Users Table: Added 'name'
    await db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE,
            password TEXT,
            name TEXT
        )
    `);

    // Tasks Table: Ensure 'priority' exists
    await db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            columnId TEXT DEFAULT 'todo',
            orderIndex INTEGER,
            userId TEXT,
            priority TEXT DEFAULT 'medium',
            FOREIGN KEY(userId) REFERENCES users(id)
        )
    `);
    
    console.log("✅ Database Upgraded (Names & Priorities)");
    return db;
};

module.exports = connectDB;