
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {
    const [tasks, setTasks] = useState([]);

    // Task form states
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [status, setStatus] = useState("Pending");
    const [category, setCategory] = useState("General");
    const [dueDate, setDueDate] = useState("");

    const [editingId, setEditingId] = useState(null);

    // Search and filter states
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [filterPriority, setFilterPriority] = useState("All");
    const [filterCategory, setFilterCategory] = useState("All");
    const [sortBy, setSortBy] = useState("newest");

    const [message, setMessage] = useState("");

    // Fetch tasks
    const fetchTasks = async () => {
        try {
            const response = await API.get("/tasks");
            const data = response.data;

            if (Array.isArray(data)) {
                setTasks(data);
            } else if (Array.isArray(data.tasks)) {
                setTasks(data.tasks);
            } else if (Array.isArray(data.data)) {
                setTasks(data.data);
            } else if (Array.isArray(data.results)) {
                setTasks(data.results);
            } else {
                setTasks([]);
            }
        } catch (error) {
            console.error(error);
            setMessage("Unable to load tasks.");
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Reset form
    const resetForm = () => {
        setTitle("");
        setDescription("");
        setPriority("Medium");
        setStatus("Pending");
        setCategory("General");
        setDueDate("");
        setEditingId(null);
    };

    // Add or update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setMessage("Please enter a task title.");
            return;
        }

        const taskData = {
            title,
            description,
            priority,
            status,
            category,
            dueDate: dueDate || null
        };

        try {
            if (editingId) {
                await API.put(`/tasks/${editingId}`, taskData);
                setMessage("Task updated successfully!");
            } else {
                await API.post("/tasks", taskData);
                setMessage("Task added successfully!");
            }

            resetForm();
            fetchTasks();
        } catch (error) {
            console.error(error);
            setMessage(
                error.response?.data?.message || "Unable to save task."
            );
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setTitle(task.title || "");
        setDescription(task.description || "");
        setPriority(task.priority || "Medium");
        setStatus(task.status || "Pending");
        setCategory(task.category || "General");

        setDueDate(
            task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : ""
        );

        setEditingId(task._id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Delete task
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await API.delete(`/tasks/${id}`);
            setMessage("Task deleted successfully!");
            fetchTasks();
        } catch (error) {
            console.error(error);
            setMessage("Unable to delete task.");
        }
    };

    // Update status
    const handleStatusChange = async (task, newStatus) => {
        try {
            await API.put(`/tasks/${task._id}`, {
                ...task,
                status: newStatus
            });

            fetchTasks();
        } catch (error) {
            console.error(error);
            setMessage("Unable to update task status.");
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    // Statistics
    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completedTasks = tasks.filter(
        task => task.status === "Completed"
    ).length;

    // Search, filter and sorting
    const filteredTasks = tasks
        .filter(task =>
            (task.title || "").toLowerCase().includes(search.toLowerCase())
        )
        .filter(task =>
            filterStatus === "All" || task.status === filterStatus
        )
        .filter(task =>
            filterPriority === "All" || task.priority === filterPriority
        )
        .filter(task =>
            filterCategory === "All" ||
            (task.category || "General") === filterCategory
        )
        .sort((a, b) => {
            if (sortBy === "newest") {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }

            if (sortBy === "oldest") {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }

            if (sortBy === "dueSoonest") {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;

                return new Date(a.dueDate) - new Date(b.dueDate);
            }

            return 0;
        });

    return (
        <div className="dashboard-container">

            {/* Header */}
            <div className="dashboard-header">
                <div>
                    <h1>Task Management Dashboard</h1>
                    <p>Manage your daily tasks efficiently.</p>
                </div>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {/* Message */}
            {message && (
                <p className="message">{message}</p>
            )}

            {/* Statistics */}
            <div className="stats-container">

                <div className="stat-card">
                    <h3>Total Tasks</h3>
                    <h2>{totalTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>Pending</h3>
                    <h2>{pendingTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>In Progress</h3>
                    <h2>{inProgressTasks}</h2>
                </div>

                <div className="stat-card">
                    <h3>Completed</h3>
                    <h2>{completedTasks}</h2>
                </div>

            </div>

            {/* Add / Edit Task Form */}
            <div className="task-form-container">

                <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>

                <form onSubmit={handleSubmit} className="task-form">

                    <div className="form-group full-width">
                        <label>Task Title</label>
                        <input
                            type="text"
                            placeholder="Enter task title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Description</label>
                        <textarea
                            placeholder="Enter task description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label>Priority</label>
                        <select
                            value={priority}
                            onChange={e => setPriority(e.target.value)}
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Status</label>
                        <select
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <select
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                        >
                            <option value="General">General</option>
                            <option value="Work">Work</option>
                            <option value="Study">Study</option>
                            <option value="Personal">Personal</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Due Date</label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={e => setDueDate(e.target.value)}
                        />
                    </div>

                    <div className="form-buttons full-width">
                        <button type="submit">
                            {editingId ? "Update Task" : "Add Task"}
                        </button>

                        {editingId && (
                            <button type="button" onClick={resetForm}>
                                Cancel Edit
                            </button>
                        )}
                    </div>

                </form>
            </div>

            {/* Search and Filters */}
            <div className="filter-container">

                <input
                    type="text"
                    placeholder="Search tasks..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>

                <select
                    value={filterPriority}
                    onChange={e => setFilterPriority(e.target.value)}
                >
                    <option value="All">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>

                <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                >
                    <option value="All">All Categories</option>
                    <option value="General">General</option>
                    <option value="Work">Work</option>
                    <option value="Study">Study</option>
                    <option value="Personal">Personal</option>
                </select>

                <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="dueSoonest">Due Date Soonest</option>
                </select>

            </div>

            {/* Task List */}
            <div className="tasks-section">

                <h2>My Tasks</h2>

                {filteredTasks.length === 0 ? (
                    <p>No tasks found.</p>
                ) : (
                    <div className="tasks-list">

                        {filteredTasks.map(task => (

                            <div className="task-card" key={task._id}>

                                <h3>{task.title}</h3>

                                <p>
                                    {task.description || "No description"}
                                </p>

                                <p>
                                    <strong>Category:</strong>{" "}
                                    {task.category || "General"}
                                </p>

                                <p>
                                    <strong>Priority:</strong>{" "}
                                    {task.priority}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {task.status}
                                </p>

                                <p>
                                    <strong>Due Date:</strong>{" "}
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "Not set"}
                                </p>

                                <label>Change Status:</label>

                                <select
                                    value={task.status}
                                    onChange={e =>
                                        handleStatusChange(task, e.target.value)
                                    }
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <div className="task-actions">

                                    <button onClick={() => handleEdit(task)}>
                                        Edit
                                    </button>

                                    <button onClick={() => handleDelete(task._id)}>
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default Dashboard;
