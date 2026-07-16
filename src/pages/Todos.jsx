import { useState, useEffect } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

function Todos() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [deletedTodo, setDeletedTodo] = useState(null);
  const [timer, setTimer] = useState(null);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchTodos();
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchTodos = async () => {
    try {
      const { data } = await API.get("/todos");
      setTodos(data);
    } catch {
      navigate("/login");
    }
  };

  const addTodo = async () => {
    if (!title.trim()) return;
    const { data } = await API.post("/todos", { title });
    setTodos([data, ...todos]);
    setTitle("");
    showToast("✅ Task যোগ হয়েছে!");
  };

  const toggleTodo = async (id, completed) => {
    const { data } = await API.put(`/todos/${id}`, { completed: !completed });
    setTodos(todos.map((t) => (t._id === id ? data : t)));
    showToast(completed ? "↩️ Task pending করা হয়েছে" : "✅ Task সম্পন্ন!");
  };

  const deleteTodo = async (todo) => {
    await API.delete(`/todos/${todo._id}`);
    setTodos(todos.filter((t) => t._id !== todo._id));
    setDeletedTodo(todo);
    showToast("🗑️ Task delete হয়েছে", "warning");
    if (timer) clearTimeout(timer);
    const newTimer = setTimeout(() => setDeletedTodo(null), 10000);
    setTimer(newTimer);
  };

  const restoreTodo = async () => {
    const { data } = await API.post("/todos", { title: deletedTodo.title });
    setTodos([data, ...todos]);
    setDeletedTodo(null);
    clearTimeout(timer);
    showToast("↩️ Task restore হয়েছে!");
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const completed = todos.filter((t) => t.completed).length;
  const progress = todos.length > 0 ? (completed / todos.length) * 100 : 0;

  const filteredTodos = todos.filter((t) => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white relative overflow-hidden">
      {/* Aurora Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-1/2 -right-40 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute -bottom-40 left-1/3 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-2xl shadow-2xl text-sm font-medium transition-all ${
            toast.type === "warning"
              ? "bg-yellow-500/20 border border-yellow-500/40 text-yellow-300"
              : "bg-violet-500/20 border border-violet-500/40 text-violet-300"
          }`}
        >
          {toast.msg}
        </div>
      )}

      <div className="relative max-w-lg mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center font-black text-lg shadow-lg shadow-violet-500/20">
              {user.name?.[0]?.toUpperCase() || "?"}
            </div>
            <div>
              <p className="font-bold text-sm">{user.name || "User"}</p>
              <p className="text-gray-500 text-xs">{user.email || ""}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-400/50 px-4 py-2 rounded-full transition-all duration-300"
          >
            Logout →
          </button>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-violet-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
          ✦ My Tasks
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          {completed} of {todos.length} completed
        </p>

        {/* Progress */}
        {todos.length > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-violet-500 via-pink-500 to-blue-500 h-2 rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            {
              label: "মোট",
              value: todos.length,
              color: "from-violet-600/20 to-violet-800/20 border-violet-500/20",
            },
            {
              label: "Pending",
              value: todos.filter((t) => !t.completed).length,
              color: "from-yellow-600/20 to-yellow-800/20 border-yellow-500/20",
            },
            {
              label: "Done",
              value: completed,
              color: "from-green-600/20 to-green-800/20 border-green-500/20",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`bg-gradient-to-br ${stat.color} border rounded-2xl p-3 text-center`}
            >
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Restore */}
        {deletedTodo && (
          <div className="mb-4 bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-2xl flex justify-between items-center">
            <p className="text-yellow-400 text-sm">
              🗑️ "{deletedTodo.title.substring(0, 20)}..." delete হয়েছে
            </p>
            <button
              onClick={restoreTodo}
              className="text-yellow-400 border border-yellow-400/50 px-3 py-1 rounded-full text-sm hover:bg-yellow-400 hover:text-black transition-all duration-300"
            >
              ↩ Restore
            </button>
          </div>
        )}

        {/* Add Todo */}
        <div className="flex gap-2 mb-6">
          <input
            className="flex-1 bg-gray-800/50 border border-gray-700 focus:border-violet-500 p-3 rounded-2xl outline-none transition-all placeholder-gray-600"
            placeholder="নতুন task লেখো..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && addTodo()}
          />
          <button
            onClick={addTodo}
            className="bg-gradient-to-r from-violet-600 to-pink-600 px-5 py-3 rounded-2xl font-bold hover:opacity-90 transition-all hover:scale-105"
          >
            +
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {["all", "pending", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                filter === f
                  ? "bg-gradient-to-r from-violet-600 to-pink-600 text-white"
                  : "bg-gray-800/50 text-gray-400 hover:text-white border border-gray-700"
              }`}
            >
              {f === "all" ? "সব" : f === "pending" ? "Pending" : "Done"}
            </button>
          ))}
        </div>

        {/* Empty */}
        {filteredTodos.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <p className="text-5xl mb-4">✦</p>
            <p>কোনো task নেই!</p>
          </div>
        )}

        {/* List */}
        <div className="space-y-3">
          {filteredTodos.map((todo) => (
            <div
              key={todo._id}
              className={`group flex items-center gap-4 p-4 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
                todo.completed
                  ? "bg-gray-800/20 border-gray-800"
                  : "bg-gray-800/50 border-gray-700 hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/10"
              }`}
            >
              <button
                onClick={() => toggleTodo(todo._id, todo.completed)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 hover:scale-110 ${
                  todo.completed
                    ? "bg-gradient-to-r from-violet-600 to-pink-600 border-transparent"
                    : "border-gray-600 hover:border-violet-500"
                }`}
              >
                {todo.completed && (
                  <span className="text-white text-xs">✓</span>
                )}
              </button>

              <span
                className={`flex-1 transition-all duration-300 ${
                  todo.completed ? "line-through text-gray-500" : "text-white"
                }`}
              >
                {todo.title}
              </span>

              <button
                onClick={() => deleteTodo(todo)}
                className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all duration-300"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Todos;
