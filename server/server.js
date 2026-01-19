const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const authController = require('./controllers/authController'); // Import Auth Controller
const authMiddleware = require('./middleware/auth'); // Import Protection

const app = express();

app.use(cors());
app.use(express.json());

// Public Routes (No Key Needed)
app.post('/api/register', authController.register);
app.post('/api/login', authController.login);

// Protected Routes (Key Required)
app.use('/api/tasks', authMiddleware, taskRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Pro Server (Secured) running on port ${PORT}`));