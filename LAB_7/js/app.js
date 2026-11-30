const FILTER_MAP = {
    All: () => true,
    Active: (task) => !task.completed,
    Completed: (task) => task.completed,
};

const FILTER_NAMES = Object.keys(FILTER_MAP);

function App(props) {
    const [tasks, setTasks] = React.useState(props.tasks);
    const [filter, setFilter] = React.useState("All");

    function addTask(name) {
        const newTask = { id: `todo-${Date.now()}`, name, completed: false };
        setTasks([...tasks, newTask]);
    }

    function toggleTaskCompleted(id) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    }

    function deleteTask(id) {
        setTasks(tasks.filter(task => task.id !== id));
    }

    function editTask(id, newName) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, name: newName } : task
        ));
    }

    const taskList = tasks
        .filter(FILTER_MAP[filter])
        .map(task => (
            <Todo
                key={task.id}
                id={task.id}
                name={task.name}
                completed={task.completed}
                toggleTaskCompleted={toggleTaskCompleted}
                deleteTask={deleteTask}
                editTask={editTask}
            />
        ));

    const filterList = FILTER_NAMES.map(name => (
        <FilterButton
            key={name}
            name={name}
            isPressed={name === filter}
            setFilter={setFilter}
        />
    ));

    const tasksNoun = taskList.length !== 1 ? "tasks" : "task";
    const headingText = `${taskList.length} ${tasksNoun} remaining`;

    return (
        <div className="todoapp">
            <h1>TodoMatic</h1>
            <Form addTask={addTask} />
            <div className="btn-group">{filterList}</div>
            <h2>{headingText}</h2>
            <ul className="todo-list">{taskList}</ul>
        </div>
    );
}

const DATA = [
    { id: "todo-0", name: "Eat", completed: true },
    { id: "todo-1", name: "Sleep", completed: false },
    { id: "todo-2", name: "Repeat", completed: false },
];

ReactDOM.createRoot(document.getElementById("root")).render(<App tasks={DATA} />);