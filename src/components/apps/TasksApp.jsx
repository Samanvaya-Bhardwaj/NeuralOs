import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle, Circle } from 'lucide-react';

const TasksApp = () => {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Build AI interface', completed: true, priority: 'high' },
    { id: 2, title: 'Integrate databases', completed: false, priority: 'high' },
    { id: 3, title: 'Optimize performance', completed: false, priority: 'medium' },
    { id: 4, title: 'Add user authentication', completed: true, priority: 'high' },
  ]);
  const [newTask, setNewTask] = useState('');

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([
        ...tasks,
        { id: Date.now(), title: newTask, completed: false, priority: 'medium' }
      ]);
      setNewTask('');
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high':
        return 'bg-red-500/20 border-red-500/50 text-red-300';
      case 'medium':
        return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300';
      default:
        return 'bg-green-500/20 border-green-500/50 text-green-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 mb-2">Tasks</h1>
        <p className="text-cyan-300/60">Manage your productive workload</p>
      </div>

      {/* Add Task */}
      <div className="flex gap-3">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          className="flex-1 bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
        />
        <button
          onClick={addTask}
          className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center gap-2"
        >
          <Plus size={20} />
          Add
        </button>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-slate-800/30 border border-cyan-400/20">
          <div className="text-2xl font-bold text-cyan-400">{tasks.length}</div>
          <div className="text-cyan-300/60 text-sm">Total Tasks</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/30 border border-cyan-400/20">
          <div className="text-2xl font-bold text-green-400">{tasks.filter(t => t.completed).length}</div>
          <div className="text-cyan-300/60 text-sm">Completed</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/30 border border-cyan-400/20">
          <div className="text-2xl font-bold text-yellow-400">{tasks.filter(t => !t.completed).length}</div>
          <div className="text-cyan-300/60 text-sm">Pending</div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {tasks.map(task => (
          <div
            key={task.id}
            className={`flex items-center gap-4 p-4 rounded-lg border transition-all duration-300 ${
              task.completed
                ? 'bg-slate-800/20 border-cyan-400/10 opacity-60'
                : 'bg-slate-800/40 border-cyan-400/30 hover:border-cyan-400/60'
            }`}
          >
            <button
              onClick={() => toggleTask(task.id)}
              className="flex-shrink-0"
            >
              {task.completed ? (
                <CheckCircle size={24} className="text-green-400" />
              ) : (
                <Circle size={24} className="text-cyan-400" />
              )}
            </button>
            <div className="flex-1">
              <p className={`font-medium ${task.completed ? 'line-through text-cyan-300/50' : 'text-cyan-300'}`}>
                {task.title}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
            <button
              onClick={() => deleteTask(task.id)}
              className="flex-shrink-0 text-cyan-300/40 hover:text-red-400 transition-colors duration-200"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TasksApp;
