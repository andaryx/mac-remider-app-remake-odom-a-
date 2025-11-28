 // Enhanced task management with completed tasks fix
    const taskList = document.getElementById('task-list');
    const sectionTitle = document.getElementById('section-title');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const searchInput = document.getElementById('searchInput');
    const completedItem = document.getElementById('completed-item');
    
    // Task data structure
    let tasks = JSON.parse(localStorage.getItem('reminderTasks')) || [
      { id: 1, text: "Buy groceries for the week", completed: false, category: "Today" },
      { id: 2, text: "Dentist appointment at 3 PM", completed: false, category: "Scheduled" },
      { id: 3, text: "Prepare presentation for meeting", completed: true, category: "Work" },
      { id: 4, text: "Call mom for her birthday", completed: false, category: "Personal" },
      { id: 5, text: "Finish quarterly reports", completed: false, category: "Urgent" }
    ];
    
    let currentSection = 'Today';
    let selectedCategory = 'Today';
    
    // Initialize the app
    function initApp() {
      renderTasks();
      attachEventListeners();
      updateCompletedCount();
    }
    
    // Set current section
    function setSection(section, color) {
      currentSection = section;
      document.querySelectorAll('.section, .list-item').forEach(el => {
        el.classList.remove('active');
      });
      
      if (section === 'Completed') {
        completedItem.classList.add('active');
      } else {
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
      }
      
      // Update section title
      let icon = '';
      switch(section) {
        case 'Today': icon = '<i class="fas fa-sun"></i>'; break;
        case 'Scheduled': icon = '<i class="fas fa-calendar"></i>'; break;
        case 'All': icon = '<i class="fas fa-tasks"></i>'; break;
        case 'Flagged': icon = '<i class="fas fa-flag"></i>'; break;
        case 'Reminders': icon = '<i class="fas fa-list"></i>'; break;
        case 'Completed': icon = '<i class="fas fa-check-circle"></i>'; break;
      }
      sectionTitle.innerHTML = `${icon} ${section}`;
      sectionTitle.style.color = color;
      
      renderTasks();
    }
    
    // Update completed tasks count
    function updateCompletedCount() {
      const completedCount = tasks.filter(task => task.completed).length;
      if (completedCount > 0) {
        completedItem.innerHTML = '<i class="fas fa-check-circle"></i> Completed <span class="count-badge">' + completedCount + '</span>';
      } else {
        completedItem.innerHTML = '<i class="fas fa-check-circle"></i> Completed';
      }
    }
    
    // Render tasks based on current section
    function renderTasks() {
      const query = searchInput.value.toLowerCase();
      
      // Filter tasks based on current section and search query
      let filteredTasks = [];
      
      if (currentSection === 'Completed') {
        filteredTasks = tasks.filter(task => task.completed);
      } else if (currentSection === 'All') {
        filteredTasks = tasks;
      } else {
        filteredTasks = tasks.filter(task => task.category === currentSection);
      }
      
      // Apply search filter
      if (query) {
        filteredTasks = filteredTasks.filter(task => 
          task.text.toLowerCase().includes(query)
        );
      }
      
      // Display tasks or empty state
      if (filteredTasks.length === 0) {
        if (query) {
          taskList.innerHTML = `
            <div class="no-tasks">
              <i class="fas fa-search"></i>
              <h3>No matching reminders</h3>
              <p>Try a different search term</p>
            </div>
          `;
        } else if (currentSection === 'Completed') {
          taskList.innerHTML = `
            <div class="no-tasks">
              <i class="fas fa-check-circle"></i>
              <h3>No completed tasks</h3>
              <p>Complete some tasks to see them here</p>
            </div>
          `;
        } else {
          taskList.innerHTML = `
            <div class="empty-category">
              No tasks in ${currentSection}. Add a new task to get started.
            </div>
          `;
        }
        return;
      }
      
      taskList.innerHTML = '';
      
      filteredTasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskElement.dataset.id = task.id;
        
        taskElement.innerHTML = `
          <div class="task-circle"></div>
          <div class="task-text">
            ${task.text}
            <div class="task-category">${task.category}</div>
          </div>
          <div class="task-actions">
            <button class="delete-btn" onclick="deleteTask(${task.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        `;
        
        // Add click event to mark as complete
        taskElement.querySelector('.task-circle').addEventListener('click', () => {
          toggleTaskCompleted(task.id);
        });
        
        taskList.appendChild(taskElement);
      });
    }
    
    // Toggle task completed status
    function toggleTaskCompleted(id) {
      const task = tasks.find(task => task.id === id);
      if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateCompletedCount();
      }
    }
    
    // Delete a task
    function deleteTask(id) {
      if (confirm('Are you sure you want to delete this reminder?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateCompletedCount();
      }
    }
    
    // Show add task modal
    function showModal() {
      document.getElementById('newTask').value = '';
      modalBackdrop.classList.add('visible');
      document.getElementById('newTask').focus();
    }
    
    // Hide modal
    function hideModal() {
      modalBackdrop.classList.remove('visible');
    }
    
    // Select category in modal
    function selectCategory(category) {
      selectedCategory = category;
      document.querySelectorAll('.dot').forEach(dot => {
        dot.classList.remove('selected');
      });
      document.querySelector(`.dot[data-category="${category}"]`).classList.add('selected');
    }
    
    // Add new task
    function addTask() {
      const taskText = document.getElementById('newTask').value.trim();
      if (!taskText) return;
      
      const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        category: selectedCategory
      };
      
      tasks.push(newTask);
      saveTasks();
      renderTasks();
      hideModal();
    }
    
    // Save tasks to localStorage
    function saveTasks() {
      localStorage.setItem('reminderTasks', JSON.stringify(tasks));
    }
    
    // Attach event listeners
    function attachEventListeners() {
      // Search functionality
      searchInput.addEventListener('input', renderTasks);
      
      // Close modal when clicking outside
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) {
          hideModal();
        }
      });
      
      // Add task on Enter key
      document.getElementById('newTask').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addTask();
        }
      });
    }
    
    // Initialize the app
    document.addEventListener('DOMContentLoaded', initApp);