const jwt = require('jsonwebtoken');
const SECRET_KEY = "my_super_secret_key_change_this_later";

module.exports = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: "Access Denied" });

    try {
        // Remove "Bearer " prefix if present
        const cleanToken = token.replace('Bearer ', '');
        const verified = jwt.verify(cleanToken, SECRET_KEY);
        req.user = verified; // Attach user info to the request
        next();
    } catch (err) {
        res.status(400).json({ error: "Invalid Token" });
    }
};