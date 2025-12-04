// Simple To-Do List - Single-file React component
// Paste this file into a Create React App (src/App.jsx) or Vite React project.
// Tailwind CSS utility classes are used for styling. If Tailwind is not installed,
// basic styles will still work but will require adding Tailwind or replacing classes.

import React, { useEffect, useState, useRef } from 'react';

export default function ToDoApp() {
  const STORAGE_KEY = 'todos_v1';

  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all'); // all | active | completed
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  function addTask(e) {
    e?.preventDefault();
    const title = input.trim();
    if (!title) return;

    if (editingId) {
      setTasks(prev => prev.map(t => (t.id === editingId ? { ...t, title } : t)));
      setEditingId(null);
    } else {
      const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
    }

    setInput('');
  }

  function toggleComplete(id) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function removeTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  function startEdit(task) {
    setEditingId(task.id);
    setInput(task.title);
    if (inputRef.current) inputRef.current.focus();
  }

  function clearCompleted() {
    setTasks(prev => prev.filter(t => !t.completed));
  }

  function reorder(up, id) {
    setTasks(prev => {
      const idx = prev.findIndex(t => t.id === id);
      if (idx === -1) return prev;
      const newIndex = up ? Math.max(0, idx - 1) : Math.min(prev.length - 1, idx + 1);
      if (newIndex === idx) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(newIndex, 0, item);
      return copy;
    });
  }

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const remaining = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md p-6">
        <header className="mb-4">
          <h1 className="text-2xl font-semibold">To-Do List</h1>
          <p className="text-sm text-gray-500">Simple, accessible, localStorage-backed task manager</p>
        </header>

        <form onSubmit={addTask} className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            aria-label="Task title"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            disabled={!input.trim()}
          >
            {editingId ? 'Save' : 'Add'}
          </button>
        </form>

        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-indigo-100' : 'bg-gray-100'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-3 py-1 rounded ${filter === 'active' ? 'bg-indigo-100' : 'bg-gray-100'}`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-3 py-1 rounded ${filter === 'completed' ? 'bg-indigo-100' : 'bg-gray-100'}`}
            >
              Completed
            </button>
          </div>

          <div className="text-sm text-gray-600">{remaining} left</div>
        </div>

        <ul className="space-y-2">
          {filtered.length === 0 && (
            <li className="text-center text-sm text-gray-400 py-6">No tasks to show</li>
          )}

          {filtered.map(task => (
            <li key={task.id} className="flex items-center gap-3 p-3 border rounded-lg">
              <button
                aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                onClick={() => toggleComplete(task.id)}
                className={`w-8 h-8 flex items-center justify-center rounded-full border ${task.completed ? 'bg-indigo-600 text-white' : 'bg-white'}`}>
                {task.completed ? '✓' : ''}
              </button>

              <div className="flex-1">
                <div className={`select-none ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {task.title}
                </div>
                <div className="text-xs text-gray-400">{new Date(task.createdAt).toLocaleString()}</div>
              </div>

              <div className="flex items-center gap-2">
                <button title="Move up" onClick={() => reorder(true, task.id)} className="p-1 rounded hover:bg-gray-100">↑</button>
                <button title="Move down" onClick={() => reorder(false, task.id)} className="p-1 rounded hover:bg-gray-100">↓</button>
                <button onClick={() => startEdit(task)} title="Edit" className="p-1 rounded hover:bg-gray-100">✎</button>
                <button onClick={() => removeTask(task.id)} title="Delete" className="p-1 rounded hover:bg-red-50 text-red-600">🗑</button>
              </div>
            </li>
          ))}
        </ul>

        <footer className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setTasks(prev => prev.map(t => ({ ...t, completed: true })))} className="px-3 py-1 bg-gray-100 rounded">Mark all done</button>
            <button onClick={() => setTasks([])} className="px-3 py-1 bg-gray-100 rounded">Clear all</button>
            <button onClick={clearCompleted} className="px-3 py-1 bg-gray-100 rounded">Clear completed</button>
          </div>
        
        </footer>
      </div>
    </div>
  );
}
