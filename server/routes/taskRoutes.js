const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// Define the routes
router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.put('/:id/move', taskController.updateTaskPosition);
router.delete('/:id', taskController.deleteTask);
router.put('/:id/details', taskController.updateTaskDetails);

// 👇 THIS WAS MISSING: The Import Route
router.post('/import', taskController.importTasks);

module.exports = router;