document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const addTaskForm = document.getElementById('addTaskForm');
            const tasksContainer = document.getElementById('tasksContainer');
            const filterBtns = document.querySelectorAll('.filter-btn');
            const totalTasksEl = document.getElementById('total-tasks');
            const completedTasksEl = document.getElementById('completed-tasks');
            const pendingTasksEl = document.getElementById('pending-tasks');
            
            // State
            let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            let currentFilter = 'all';
            
            // Initialize
            updateStats();
            renderTasks();
            
            // Event Listeners
            addTaskForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const title = document.getElementById('taskTitle').value;
                const description = document.getElementById('taskDescription').value;
                const priority = document.getElementById('taskPriority').value;
                const dueDate = document.getElementById('taskDueDate').value;
                
                const newTask = {
                    id: Date.now(),
                    title,
                    description,
                    priority,
                    dueDate,
                    completed: false,
                    createdAt: new Date().toISOString()
                };
                
                tasks.push(newTask);
                saveTasks();
                renderTasks();
                updateStats();
                
                addTaskForm.reset();
            });
            
            filterBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    filterBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    currentFilter = this.dataset.filter;
                    renderTasks();
                });
            });
            
            // Functions
            function saveTasks() {
                localStorage.setItem('tasks', JSON.stringify(tasks));
            }
            
            function updateStats() {
                totalTasksEl.textContent = tasks.length;
                const completedCount = tasks.filter(task => task.completed).length;
                completedTasksEl.textContent = completedCount;
                pendingTasksEl.textContent = tasks.length - completedCount;
            }
            
            function renderTasks() {
                let filteredTasks = tasks;
                
                if (currentFilter === 'pending') {
                    filteredTasks = tasks.filter(task => !task.completed);
                } else if (currentFilter === 'completed') {
                    filteredTasks = tasks.filter(task => task.completed);
                }
                
                if (filteredTasks.length === 0) {
                    tasksContainer.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-clipboard-list"></i>
                            <h3>No tasks ${currentFilter !== 'all' ? currentFilter : ''}</h3>
                            <p>${currentFilter === 'all' ? 'Add a task to get started' : 'Try changing your filters'}</p>
                        </div>
                    `;
                    return;
                }
                
                tasksContainer.innerHTML = '';
                
                filteredTasks.forEach(task => {
                    const taskEl = document.createElement('div');
                    taskEl.className = `task ${task.priority} ${task.completed ? 'completed' : ''}`;
                    
                    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
                    
                    taskEl.innerHTML = `
                        <div class="task-content">
                            <div class="task-title">
                                ${task.completed ? '<i class="fas fa-check-circle" style="color:var(--success)"></i>' : '<i class="far fa-circle"></i>'}
                                ${task.title}
                            </div>
                            <div class="task-desc">${task.description || 'No description'}</div>
                            <div class="task-meta">
                                <span><i class="fas fa-bolt"></i> ${task.priority}</span>
                                <span><i class="far fa-calendar"></i> ${dueDate}</span>
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="action-btn complete" data-id="${task.id}">
                                <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                            </button>
                            <button class="action-btn delete" data-id="${task.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `;
                    
                    tasksContainer.appendChild(taskEl);
                });
                
                // Add event listeners to action buttons
                document.querySelectorAll('.action-btn.complete').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const taskId = parseInt(this.dataset.id);
                        toggleTaskComplete(taskId);
                    });
                });
                
                document.querySelectorAll('.action-btn.delete').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const taskId = parseInt(this.dataset.id);
                        deleteTask(taskId);
                    });
                });
            }
            
            function toggleTaskComplete(taskId) {
                tasks = tasks.map(task => {
                    if (task.id === taskId) {
                        return { ...task, completed: !task.completed };
                    }
                    return task;
                });
                
                saveTasks();
                renderTasks();
                updateStats();
            }
            
            function deleteTask(taskId) {
                tasks = tasks.filter(task => task.id !== taskId);
                saveTasks();
                renderTasks();
                updateStats();
            }
        });