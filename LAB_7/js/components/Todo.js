function Todo(props) {
    const [isEditing, setEditing] = React.useState(false);
    const [newName, setNewName] = React.useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (newName.trim() === "") return;
        props.editTask(props.id, newName);
        setNewName("");
        setEditing(false);
    }

    const editingTemplate = (
        <form onSubmit={handleSubmit}>
            <label htmlFor={props.id}>New name for {props.name}</label>
            <input
                id={props.id}
                className="todo-text"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
            />
            <div className="btn-group">
                <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn__primary">Save</button>
            </div>
        </form>
    );

    const viewTemplate = (
        <div>
            <div className="c-cb">
                <input
                    id={props.id}
                    type="checkbox"
                    defaultChecked={props.completed}
                    onChange={() => props.toggleTaskCompleted(props.id)}
                />
                <label htmlFor={props.id}>{props.name}</label>
            </div>
            <div className="btn-group">
                <button type="button" className="btn" onClick={() => setEditing(true)}>Edit</button>
                <button type="button" className="btn btn__danger" onClick={() => props.deleteTask(props.id)}>Delete</button>
            </div>
        </div>
    );

    return <li className="todo">{isEditing ? editingTemplate : viewTemplate}</li>;
}