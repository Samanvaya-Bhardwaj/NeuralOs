import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { ListChecks, Loader2, Mic, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useTasks, deriveTasksFromText } from '../../hooks/useTasks';

const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

const columns = [
  { id: 'todo', title: 'Todo' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const priorityChip = {
  high: 'bg-red-500/10 border-red-400/40 text-red-200',
  medium: 'bg-amber-500/10 border-amber-400/40 text-amber-200',
  low: 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200',
};

const TasksApp = () => {
  const { tasks, grouped, addTask, addTasksFromText, updateTask, updateTaskStatus, deleteTask } = useTasks();
  const [view, setView] = useState('kanban');
  const [newTitle, setNewTitle] = useState('');
  const [newStatus, setNewStatus] = useState('todo');
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiMessage, setAiMessage] = useState('');

  // Expose a simple hook for voice commands (Assistant can call window.createTasksFromVoice)
  useEffect(() => {
    window.createTasksFromVoice = (text) => addTasksFromText(text);
    return () => {
      delete window.createTasksFromVoice;
    };
  }, [addTasksFromText]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const todo = total - done - inProgress;
    return { total, done, inProgress, todo };
  }, [tasks]);

  const handleAdd = () => {
    addTask(newTitle, { status: newStatus });
    setNewTitle('');
  };

  const onDragEnd = (result) => {
    const { destination, draggableId } = result;
    if (!destination) return;
    const destStatus = destination.droppableId;
    if (!['todo', 'in-progress', 'done'].includes(destStatus)) return;
    updateTaskStatus(draggableId, destStatus);
  };

  const parseAiReply = (text) => {
    if (!text) return [];
    try {
      const json = JSON.parse(text);
      const arr = Array.isArray(json) ? json : json.tasks;
      if (Array.isArray(arr)) {
        return arr
          .map((item) => (typeof item === 'string' ? { title: item } : item))
          .filter((t) => t && t.title);
      }
    } catch (err) {
      // ignore parse errors
    }
    // fallback: derive from text
    return deriveTasksFromText(text).map((title) => ({ title }));
  };

  const extractTasksWithAi = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiMessage('');
    try {
      const prompt = `Extract a concise task list from this text. Return JSON array of {"title": string, "status"?: "todo"|"in-progress"|"done"}. Text: ${aiInput}`;
      const response = await fetch(`${API_URL || ''}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const raw = await response.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch (_) {
        // ignore
      }

      if (!response.ok) {
        throw new Error((data && data.message) || raw || 'AI request failed');
      }

      const replyText = (data && (data.reply || data.text)) || raw;
      const parsed = parseAiReply(replyText);

      if (!parsed.length) {
        setAiMessage('No tasks detected.');
        return;
      }

      parsed.forEach((t) => {
        const status = ['todo', 'in-progress', 'done'].includes(t.status) ? t.status : 'todo';
        addTask(t.title, { status });
      });
      setAiMessage(`Added ${parsed.length} task(s) from AI.`);
      setAiInput('');
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const renderTaskCard = (task) => (
    <div
      key={task.id}
      className="p-3 rounded-lg border border-cyan-400/20 bg-slate-900/50 hover:border-cyan-400/60 transition-all flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-2">
        <input
          type="text"
          value={task.title}
          onChange={(e) => updateTask(task.id, { title: e.target.value })}
          className="flex-1 bg-transparent text-cyan-100 text-sm focus:outline-none"
        />
        <button
          onClick={() => deleteTask(task.id)}
          className="text-cyan-300/50 hover:text-red-400"
          title="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <select
          value={task.status || 'todo'}
          onChange={(e) => updateTaskStatus(task.id, e.target.value)}
          className="bg-slate-800/60 border border-cyan-400/30 text-cyan-100 text-xs rounded px-2 py-1 focus:outline-none focus:border-cyan-400/60"
        >
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
    </div>
  );

  const renderKanbanColumn = (columnId, title) => (
    <Droppable droppableId={columnId} key={columnId}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className="flex-1 min-h-[300px] rounded-xl border border-cyan-500/20 bg-slate-900/40 p-3 space-y-3"
        >
          <div className="flex items-center justify-between text-cyan-200 text-sm font-semibold">
            <span>{title}</span>
            <span className="text-cyan-300/60">{grouped[columnId]?.length || 0}</span>
          </div>
          {grouped[columnId]?.map((task, idx) => (
            <Draggable draggableId={task.id} index={idx} key={task.id}>
              {(draggableProvided) => (
                <div
                  ref={draggableProvided.innerRef}
                  {...draggableProvided.draggableProps}
                  {...draggableProvided.dragHandleProps}
                >
                  {renderTaskCard(task)}
                </div>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-cyan-300">Tasks</h1>
          <p className="text-cyan-300/60 text-sm">List + Kanban with AI extraction</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => setView('list')}
            className={`px-3 py-1.5 rounded-lg border ${
              view === 'list' ? 'border-cyan-400/60 text-cyan-100 bg-cyan-400/10' : 'border-cyan-400/20 text-cyan-200'
            }`}
          >
            List
          </button>
          <button
            onClick={() => setView('kanban')}
            className={`px-3 py-1.5 rounded-lg border ${
              view === 'kanban' ? 'border-cyan-400/60 text-cyan-100 bg-cyan-400/10' : 'border-cyan-400/20 text-cyan-200'
            }`}
          >
            Kanban
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'cyan', icon: '📊' },
          { label: 'Done', value: stats.done, color: 'emerald', icon: '✓' },
          { label: 'In Progress', value: stats.inProgress, color: 'amber', icon: '⚡' },
          { label: 'Todo', value: stats.todo, color: 'cyan', icon: '📝' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            className={`p-3 rounded-lg border border-${stat.color}-400/20 bg-${stat.color}-500/5`}
            style={{
              transformStyle: 'preserve-3d',
            }}
            whileHover={{
              scale: 1.05,
              rotateY: 10,
              rotateX: -5,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <div className="text-lg font-semibold text-${stat.color}-200 flex items-center gap-2">
              <span>{stat.icon}</span>
              {stat.value}
            </div>
            <div className={`text-xs text-${stat.color}-200/70`}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a task..."
              className="flex-1 min-w-[200px] bg-slate-800/60 border border-cyan-400/30 rounded-lg px-4 py-2 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30"
            />
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="bg-slate-800/60 border border-cyan-400/30 text-cyan-100 rounded-lg px-3 py-2 focus:outline-none"
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold flex items-center gap-2"
            >
              <Plus size={16} /> Add
            </button>
          </div>

          {view === 'list' && (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-lg border border-cyan-400/20 bg-slate-900/50 flex items-start gap-3"
                >
                  <div className="flex-1">
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) => updateTask(task.id, { title: e.target.value })}
                      className="w-full bg-transparent text-cyan-100 text-sm focus:outline-none"
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-cyan-300/60">Status:</span>
                      <select
                        value={task.status || 'todo'}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                        className="bg-slate-800/60 border border-cyan-400/30 text-cyan-100 text-xs rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="todo">Todo</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-cyan-300/50 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="text-cyan-300/50 text-sm">No tasks yet.</div>
              )}
            </div>
          )}

          {view === 'kanban' && (
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="grid md:grid-cols-3 gap-3">
                {columns.map((col) => renderKanbanColumn(col.id, col.title))}
              </div>
            </DragDropContext>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-cyan-500/20 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center gap-2 text-cyan-100 font-semibold">
              <Sparkles size={16} /> Extract tasks with AI
            </div>
            <textarea
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Paste a paragraph or meeting notes..."
              rows={6}
              className="w-full bg-slate-800/60 border border-cyan-400/30 rounded-lg px-3 py-2 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/70"
            />
            <div className="flex gap-2">
              <button
                onClick={extractTasksWithAi}
                disabled={aiLoading}
                className="flex-1 px-4 py-2 rounded-lg border border-cyan-400/40 text-cyan-100 hover:bg-cyan-400/10 disabled:opacity-50 flex items-center gap-2 justify-center"
              >
                {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <ListChecks size={16} />}
                Extract Tasks
              </button>
              <button
                onClick={() => { addTasksFromText(aiInput); setAiInput(''); setAiMessage('Added tasks from text (local parse).'); }}
                disabled={aiLoading}
                className="px-3 py-2 rounded-lg border border-cyan-400/20 text-cyan-200 hover:bg-cyan-400/10"
              >
                Local Parse
              </button>
            </div>
            {(aiMessage || aiError) && (
              <div className={`text-sm rounded-lg border px-3 py-2 ${aiError ? 'border-red-500/30 text-red-200 bg-red-500/5' : 'border-cyan-400/30 text-cyan-100 bg-cyan-400/5'}`}>
                {aiError || aiMessage}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-cyan-500/20 bg-slate-900/60 p-4 space-y-3 text-sm text-cyan-200">
            <div className="font-semibold text-cyan-100">Voice / Assistant hook</div>
            <p className="text-cyan-300/70">`window.createTasksFromVoice(text)` will add parsed tasks locally (for voice commands).</p>
            <div className="flex items-center gap-2 text-cyan-300/60">
              <Mic size={14} /> Connect your assistant to call this with recognized transcript.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TasksApp;
