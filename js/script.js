let tasks = [];
let isFiltered = false;

// Event Listeners
document.getElementById('addBtn').addEventListener('click', addTask);
document.getElementById('filterBtn').addEventListener('click', toggleFilter);
document.getElementById('deleteAllBtn').addEventListener('click', deleteAllTasks);
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    
    const taskText = taskInput.value.trim();
    const dueDate = dateInput.value;

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    if (dueDate === '') {
        alert('Please select a due date!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        dueDate: dueDate,
        status: 'pending',
        addedAt: Date.now()
    };

    tasks.push(task);
    taskInput.value = '';
    dateInput.value = ''; // Reset date input to placeholder
    renderTasks();
}

function toggleFilter() {
    isFiltered = !isFiltered;
    const filterBtn = document.getElementById('filterBtn');
    
    if (isFiltered) {
        filterBtn.classList.add('active');
        filterBtn.textContent = 'FILTER: ON';
    } else {
        filterBtn.classList.remove('active');
        filterBtn.textContent = 'FILTER';
    }
    
    renderTasks();
}

function deleteAllTasks() {
    if (tasks.length === 0) {
        alert('No tasks to delete!');
        return;
    }
    
    if (confirm('Are you sure you want to delete all tasks?')) {
        tasks = [];
        isFiltered = false;
        const filterBtn = document.getElementById('filterBtn');
        filterBtn.classList.remove('active');
        filterBtn.textContent = 'FILTER';
        renderTasks();
    }
}

function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = task.status === 'pending' ? 'completed' : 'pending';
        renderTasks();
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
    }
}

function renderTasks() {
    const tbody = document.getElementById('taskTableBody');
    
    if (tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-tasks">No task found</td></tr>';
        return;
    }

    let sortedTasks = [...tasks];
    
    if (isFiltered) {
        // Sort by due date - earliest deadline first (closest deadline at top)
        sortedTasks.sort((a, b) => {
            const dateA = new Date(a.dueDate);
            const dateB = new Date(b.dueDate);
            return dateA - dateB;
        });
    } else {
        // Sort by when they were added - oldest first
        sortedTasks.sort((a, b) => a.addedAt - b.addedAt);
    }

    tbody.innerHTML = '';
    
    sortedTasks.forEach(task => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td class="task-text">${escapeHtml(task.text)}</td>
            <td>${formatDate(task.dueDate)}</td>
            <td>
                <span class="status ${task.status}">${task.status.toUpperCase()}</span>
            </td>
            <td>
                <div class="action-btns">
                    <button class="complete-btn" data-id="${task.id}">
                        ${task.status === 'pending' ? 'Complete' : 'Undo'}
                    </button>
                    <button class="delete-btn" data-id="${task.id}">Delete</button>
                </div>
            </td>
        `;
        
        // Add event listeners to buttons
        const completeBtn = row.querySelector('.complete-btn');
        const deleteBtn = row.querySelector('.delete-btn');
        
        completeBtn.addEventListener('click', function() {
            completeTask(task.id);
        });
        
        deleteBtn.addEventListener('click', function() {
            deleteTask(task.id);
        });
        
        tbody.appendChild(row);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}