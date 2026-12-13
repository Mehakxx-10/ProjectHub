import React, { useCallback, useState } from 'react';
import TaskCard from './TaskCard.jsx';

const COLUMNS = [
  {
    status: 'To Do',
    label:  'To Do',
    dotColor: '#F2685A',
    headerBg: 'bg-[#F2685A]/12 text-[#C03D4A] border-[#F2685A]/25',
    countBg: 'bg-[#F2685A]/20 text-[#C03D4A]',
  },
  {
    status: 'In Progress',
    label:  'In Progress',
    dotColor: '#F5B833',
    headerBg: 'bg-[#F5B833]/15 text-[#925C03] border-[#F5B833]/30',
    countBg: 'bg-[#F5B833]/25 text-[#925C03]',
  },
  {
    status: 'Done',
    label:  'Done',
    dotColor: '#3FA66B',
    headerBg: 'bg-[#3FA66B]/12 text-[#2A7D4E] border-[#3FA66B]/25',
    countBg: 'bg-[#3FA66B]/20 text-[#2A7D4E]',
  },
];

/**
 * KanbanColumn — Single soft-3D column of a Kanban board.
 */
function KanbanColumn({ column, tasks, onEdit, onDelete, onStatusChange, draggingId, onDragStartCard, onDragEndCard, onDropOnColumn }) {
  const { label, status, dotColor, headerBg, countBg } = column;
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={`${label} column`}
      data-testid={`kanban-column-${status}`}
      onDragOver={(e) => {
        e.preventDefault(); // required, otherwise the browser won't allow a drop
        e.dataTransfer.dropEffect = 'move';
        if (!isOver) setIsOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        const id = e.dataTransfer.getData('text/plain');
        if (id) onDropOnColumn(id, status);
      }}
      className={`flex flex-col gap-3 min-w-0 rounded-3xl p-3.5 border shadow-sm transition-colors ${
        isOver
          ? 'bg-brand/10 border-brand/40 ring-2 ring-brand/30'
          : 'bg-[#132A1D]/[0.025] border-[#132A1D]/6'
      }`}
    >
      {/* Column header */}
      <div
        className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border shadow-sm ${headerBg}`}
      >
        <span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-sm"
          style={{ background: dotColor }}
          aria-hidden="true"
        />
        <span className="font-sora font-bold text-sm tracking-tight">{label}</span>
        <span
          className={`ml-auto font-inter font-bold text-xs rounded-full px-2.5 py-0.5 shadow-sm ${countBg}`}
        >
          {tasks.length}
        </span>
      </div>

      {/* Task cards stack */}
      <div className="flex flex-col gap-3">
        {tasks.length === 0 ? (
          <div
            className="rounded-2xl flex items-center justify-center py-12 border-2 border-dashed border-[#132A1D]/10 bg-white/40 shadow-inner"
          >
            <p className="font-inter text-xs text-[#132A1D]/40 text-center font-medium">
              No tasks in {label}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              draggable
              isDragging={draggingId === task.id}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(task.id));
                e.dataTransfer.effectAllowed = 'move';
                onDragStartCard(task.id);
              }}
              onDragEnd={onDragEndCard}
            />
          ))
        )}
      </div>
    </section>
  );
}

// Memoized: a column re-renders only if its own tasks / handlers / drag state change
const MemoKanbanColumn = React.memo(KanbanColumn);

/**
 * KanbanBoard — 3D-styled three-column Kanban view.
 */
function KanbanBoard({ tasks, onEdit, onDelete, onStatusChange }) {
  const [draggingId, setDraggingId] = useState(null);

  const handleDragStartCard = useCallback((id) => setDraggingId(id), []);
  const handleDragEndCard = useCallback(() => setDraggingId(null), []);

  const handleDropOnColumn = useCallback(
    (id, newStatus) => {
      setDraggingId(null);
      const dropped = tasks.find((t) => String(t.id) === String(id));
      // Only update when the status really changes
      if (dropped && dropped.status !== newStatus) onStatusChange(dropped.id, newStatus);
    },
    [tasks, onStatusChange],
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-label="Kanban board">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        return (
          <MemoKanbanColumn
            key={col.status}
            column={col}
            tasks={colTasks}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
            draggingId={draggingId}
            onDragStartCard={handleDragStartCard}
            onDragEndCard={handleDragEndCard}
            onDropOnColumn={handleDropOnColumn}
          />
        );
      })}
    </div>
  );
}

export default KanbanBoard;
