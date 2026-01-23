const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

async function addTask() {
    try {
        const response = await fetch('http://localhost:5000/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Sync Verification Task',
                description: 'Testing real-time polling'
            })
        });
        const data = await response.json();
        console.log('Task added:', data);
    } catch (err) {
        console.error('Error adding task:', err);
    }
}

addTask();
