// Default todo items
const defaultTodos = [
    { title: 'todo 1', description: '', completed: false },
    { title: 'todo 2', description: '', completed: false }
];

// State management
let todos = [...defaultTodos];
let expandedTodoId = null;
let costs = []; // Array to store cost entries
let totalCost = 0;
let costDetailsExpanded = false;

// Target date: October 6, 2026
const targetDate = new Date('2026-10-06T00:00:00');

// DOM elements
const newTodoInput = document.getElementById('new-todo');
const descriptionInput = document.getElementById('description');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const costItemInput = document.getElementById('cost-item');
const costInput = document.getElementById('cost-input');
const addCostBtn = document.getElementById('add-cost-btn');
const costTotal = document.getElementById('cost-total');
const costDetails = document.getElementById('cost-details');
const costIcon = document.getElementById('cost-icon');
const costTotalDisplay = document.querySelector('.cost-total-display');

// Initialize app
function init() {
    renderTodos();
    setupEventListeners();
    startCountdown();
    updateCostDisplay();
}

// Setup event listeners
function setupEventListeners() {
    addBtn.addEventListener('click', handleAddTodo);
    newTodoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddTodo();
        }
    });
    addCostBtn.addEventListener('click', handleAddCost);
    costItemInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            costInput.focus();
        }
    });
    costInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddCost();
        }
    });
    if (costTotalDisplay) {
        costTotalDisplay.addEventListener('click', toggleCostDetails);
    }
}

// Countdown timer
function startCountdown() {
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate.getTime() - now;
        
        if (distance < 0) {
            document.getElementById('days').textContent = '0';
            document.getElementById('hours').textContent = '0';
            document.getElementById('minutes').textContent = '0';
            document.getElementById('seconds').textContent = '0';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = days;
        document.getElementById('hours').textContent = hours;
        document.getElementById('minutes').textContent = minutes;
        document.getElementById('seconds').textContent = seconds;
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Handle adding cost
function handleAddCost() {
    const costItem = costItemInput.value.trim();
    const costValue = parseFloat(costInput.value);
    
    if (isNaN(costValue) || costValue <= 0) {
        return;
    }
    
    const now = new Date();
    const dateStr = now.toLocaleDateString('zh-TW');
    const timeStr = now.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
    
    costs.push({
        item: costItem || '未命名項目',
        amount: costValue,
        date: dateStr,
        time: timeStr
    });
    
    totalCost += costValue;
    costItemInput.value = '';
    costInput.value = '';
    updateCostDisplay();
}

// Toggle cost details
function toggleCostDetails() {
    costDetailsExpanded = !costDetailsExpanded;
    if (costDetailsExpanded) {
        costDetails.classList.add('expanded');
        renderCostDetails();
    } else {
        costDetails.classList.remove('expanded');
    }
}

// Render cost details
function renderCostDetails() {
    costDetails.innerHTML = '';
    
    if (costs.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'cost-detail-item';
        emptyMsg.textContent = '尚無明細';
        costDetails.appendChild(emptyMsg);
        return;
    }
    
    // Show in reverse order (newest first)
    [...costs].reverse().forEach((cost, index) => {
        const detailItem = document.createElement('div');
        detailItem.className = 'cost-detail-item';
        detailItem.textContent = `${cost.date} ${cost.time} - ${cost.item} - ${cost.amount.toLocaleString('zh-TW')} 元`;
        costDetails.appendChild(detailItem);
    });
}

// Update cost display
function updateCostDisplay() {
    costTotal.textContent = totalCost.toLocaleString('zh-TW');
    
    if (costDetailsExpanded) {
        renderCostDetails();
    }
}

// Handle adding new todo
function handleAddTodo() {
    const title = newTodoInput.value.trim();
    const description = descriptionInput.value.trim();
    
    if (title === '') {
        return;
    }
    
    todos.push({
        title: title,
        description: description,
        completed: false
    });
    
    newTodoInput.value = '';
    descriptionInput.value = '';
    renderTodos();
}

// Handle deleting todo
function handleDeleteTodo(index, e) {
    e.stopPropagation(); // Prevent triggering the todo item click
    
    // Show confirmation dialog
    if (confirm('確定要刪除此項目嗎？')) {
        todos.splice(index, 1);
        if (expandedTodoId === index) {
            expandedTodoId = null;
        } else if (expandedTodoId !== null && expandedTodoId > index) {
            expandedTodoId--;
        }
        renderTodos();
    }
}

// Handle todo item click (expand/collapse description)
function handleTodoClick(index) {
    // Only expand if the todo has a description
    if (!todos[index].description || todos[index].description.trim() === '') {
        return;
    }
    
    if (expandedTodoId === index) {
        expandedTodoId = null;
    } else {
        expandedTodoId = index;
    }
    renderTodos();
}

// Render all todos
function renderTodos() {
    todoList.innerHTML = '';
    
    todos.forEach((todo, index) => {
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        todoItem.addEventListener('click', () => handleTodoClick(index));
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', (e) => {
            e.stopPropagation();
            todo.completed = e.target.checked;
        });
        
        const content = document.createElement('div');
        content.className = 'todo-item-content';
        
        const title = document.createElement('div');
        title.className = 'todo-title';
        title.textContent = todo.title;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'delete';
        deleteBtn.addEventListener('click', (e) => handleDeleteTodo(index, e));
        
        content.appendChild(title);
        
        // Only add description element if todo has a description
        if (todo.description && todo.description.trim() !== '') {
            const description = document.createElement('div');
            description.className = 'todo-description';
            if (expandedTodoId === index) {
                description.classList.add('expanded');
            }
            description.textContent = todo.description;
            content.appendChild(description);
        }
        
        todoItem.appendChild(checkbox);
        todoItem.appendChild(content);
        todoItem.appendChild(deleteBtn);
        
        todoList.appendChild(todoItem);
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
