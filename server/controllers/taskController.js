const connectDB = require('../config/db');
const { v4: uuidv4 } = require('uuid'); // <--- CRITICAL: Must be at the top

exports.getTasks = async (req, res) => {
    const db = await connectDB();
    // Only get tasks for THIS user
    const tasks = await db.all('SELECT * FROM tasks WHERE userId = ? ORDER BY orderIndex ASC', [req.user.id]);
    res.json(tasks);
};

exports.createTask = async (req, res) => {
    const db = await connectDB();
    const { title, columnId } = req.body;
    const id = uuidv4(); 
    
    // Save with userId
    await db.run(
        'INSERT INTO tasks (id, title, columnId, orderIndex, userId, priority) VALUES (?, ?, ?, ?, ?, ?)',
        [id, title, columnId, Date.now(), req.user.id, 'medium']
    );
    res.json({ id, title, columnId, priority: 'medium' });
};

exports.updateTaskPosition = async (req, res) => {
    const db = await connectDB();
    const { id } = req.params;
    const { columnId, orderIndex } = req.body;
    
    // Ensure user owns task before moving
    await db.run(
        'UPDATE tasks SET columnId = ?, orderIndex = ? WHERE id = ? AND userId = ?',
        [columnId, orderIndex, id, req.user.id]
    );
    res.json({ success: true });
};

exports.deleteTask = async (req, res) => {
    const db = await connectDB();
    const { id } = req.params;
    // Ensure user owns task before deleting
    await db.run('DELETE FROM tasks WHERE id = ? AND userId = ?', [id, req.user.id]);
    res.json({ success: true });
};

exports.updateTaskDetails = async (req, res) => {
    const db = await connectDB();
    const { id } = req.params;
    const { priority } = req.body; 
    
    await db.run(
        'UPDATE tasks SET priority = ? WHERE id = ? AND userId = ?',
        [priority, id, req.user.id]
    );
    res.json({ success: true, priority });
};

// --- IMPORT FUNCTION ---
exports.importTasks = async (req, res) => {
    const db = await connectDB();
    const tasks = req.body; // The array of tasks from the JSON file
    const userId = req.user.id; // The User B (who is importing)

    console.log(`📥 Attempting to import ${tasks.length} tasks for user ${userId}`);

    // specific sqlite "transaction" to make it fast
    await db.run('BEGIN TRANSACTION');

    try {
        for (const task of tasks) {
            // Generate a NEW ID for every task so it doesn't conflict
            const newId = uuidv4();
            
            await db.run(
                'INSERT INTO tasks (id, title, columnId, orderIndex, userId, priority) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    newId, 
                    task.title, 
                    task.columnId || 'todo', 
                    task.orderIndex || 0, 
                    userId, 
                    task.priority || 'medium'
                ]
            );
        }
        await db.run('COMMIT');
        console.log("✅ Import Successful");
        res.json({ success: true, count: tasks.length });
    } catch (err) {
        await db.run('ROLLBACK');
        console.error("❌ Import failed:", err);
        res.status(500).json({ error: "Failed to import tasks" });
    }
};