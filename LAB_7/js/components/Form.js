function Form(props) {
    const [name, setName] = React.useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (name.trim() === "") return;
        props.addTask(name);
        setName("");
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>
                <label htmlFor="new-todo-input">What needs to be done?</label>
            </h2>
            <input
                type="text"
                id="new-todo-input"
                className="input__lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
            <button type="submit" className="btn btn__primary">Add</button>
        </form>
    );
}