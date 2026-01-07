const { createApp } = Vue;

createApp({
    data() {
        return {
            todos: [],
            newTodo: {
                text: '',
                priority: '中',
                dueDate: ''
            },
            filter: 'all',
            beforeEditCache: ''
        };
    },
    computed: {
        filteredTodos() {
            if (this.filter === 'active') {
                return this.todos.filter(todo => !todo.completed);
            } else if (this.filter === 'completed') {
                return this.todos.filter(todo => todo.completed);
            }
            return this.todos;
        },
        activeTodoCount() {
            return this.todos.filter(todo => !todo.completed).length;
        },
        completedTodoCount() {
            return this.todos.filter(todo => todo.completed).length;
        }
    },
    methods: {
        addTodo() {
            const text = this.newTodo.text.trim();
            if (!text) {
                return;
            }

            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                priority: this.newTodo.priority,
                dueDate: this.newTodo.dueDate,
                createdAt: new Date().toISOString(),
                editing: false
            };

            this.todos.push(todo);

            // フォームをリセット
            this.newTodo.text = '';
            this.newTodo.priority = '中';
            this.newTodo.dueDate = '';
        },
        removeTodo(id) {
            const index = this.todos.findIndex(todo => todo.id === id);
            if (index !== -1) {
                this.todos.splice(index, 1);
            }
        },
        startEdit(todo) {
            this.beforeEditCache = todo.text;
            todo.editing = true;

            // 次のティックでinputにフォーカス
            this.$nextTick(() => {
                const editInput = this.$refs.editInput;
                if (editInput) {
                    // editInputは配列になる可能性があるので、最後の要素にフォーカス
                    const input = Array.isArray(editInput) ? editInput[editInput.length - 1] : editInput;
                    if (input) {
                        input.focus();
                        input.select();
                    }
                }
            });
        },
        finishEdit(todo) {
            if (!todo.editing) {
                return;
            }

            todo.editing = false;
            todo.text = todo.text.trim();

            if (!todo.text) {
                this.removeTodo(todo.id);
            }
        },
        cancelEdit(todo) {
            todo.editing = false;
            todo.text = this.beforeEditCache;
        },
        formatDate(dateString) {
            if (!dateString) {
                return '';
            }

            const date = new Date(dateString);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const day = date.getDate();

            return `${year}/${month}/${day}`;
        },
        isOverdue(todo) {
            if (!todo.dueDate || todo.completed) {
                return false;
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const dueDate = new Date(todo.dueDate);
            dueDate.setHours(0, 0, 0, 0);

            return dueDate < today;
        },
        saveTodos() {
            localStorage.setItem('todos', JSON.stringify(this.todos));
        },
        loadTodos() {
            const stored = localStorage.getItem('todos');
            if (stored) {
                try {
                    this.todos = JSON.parse(stored);
                } catch (e) {
                    console.error('Failed to load todos from localStorage:', e);
                    this.todos = [];
                }
            }
        }
    },
    watch: {
        todos: {
            handler() {
                this.saveTodos();
            },
            deep: true
        }
    },
    mounted() {
        this.loadTodos();
    }
}).mount('#app');
