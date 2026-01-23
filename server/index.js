const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Task = require('./models/Task');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = "mongodb+srv://ToDo:todoapp@cluster0.ia3ptgs.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// API Routes

// Status check for deployment verification
app.get('/api/status', (req, res) => {
    res.json({ status: 'ok', version: '1.0.5', timestamp: new Date() });
});

app.get('/health-check', (req, res) => {
    res.send('Backend v1.0.5 is LIVE');
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'live', version: '1.0.5' });
});

// Delete all tasks (Keep this above /api/tasks/:id to avoid parameter conflicts)
app.post('/api/tasks/clear-all', async (req, res) => {
    try {
        console.log('Received request to clear all tasks');
        await Task.deleteMany({});
        console.log('Successfully cleared all tasks from database');
        res.json({ message: 'All tasks deleted successfully' });
    } catch (err) {
        console.error('Error clearing tasks:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get all tasks
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.set('X-Backend-Version', '1.0.5');
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a task
app.post('/api/tasks', async (req, res) => {
    const task = new Task({
        title: req.body.title,
        description: req.body.description,
        tags: req.body.tags,
        dueDate: req.body.dueDate
    });

    try {
        const newTask = await task.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update a task
app.patch('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (req.body.title != null) task.title = req.body.title;
        if (req.body.description != null) task.description = req.body.description;
        if (req.body.status != null) {
            task.status = req.body.status;
            task.completedAt = req.body.status === 'completed' ? new Date() : null;
        }
        if (req.body.tags != null) task.tags = req.body.tags;
        if (req.body.dueDate != null) task.dueDate = req.body.dueDate;

        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a task
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        await task.deleteOne();
        res.json({ message: 'Task deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
