const connectDB = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const SECRET_KEY = "my_super_secret_key_change_this_later";

exports.register = async (req, res) => {
    const db = await connectDB();
    // NOW ACCEPTING NAME
    const { username, password, name } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const id = uuidv4();
        
        await db.run(
            'INSERT INTO users (id, username, password, name) VALUES (?, ?, ?, ?)',
            [id, username, hashedPassword, name]
        );
        
        res.json({ success: true, message: "User created" });
    } catch (err) {
        res.status(400).json({ error: "Username already exists" });
    }
};

exports.login = async (req, res) => {
    const db = await connectDB();
    const { username, password } = req.body;

    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    
    // RETURN NAME TO FRONTEND
    res.json({ token, username: user.username, name: user.name, userId: user.id });
};