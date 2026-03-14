import React, { memo, useCallback, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';

const TodoWidget = memo(({ tasks = [], editable = false, onChange }) => {
    const [draft, setDraft] = useState('');
    const [draftDesc, setDraftDesc] = useState('');

    const updateTask = useCallback(
        (index, nextTask) => {
            const nextTasks = tasks.map((task, taskIndex) => (taskIndex === index ? nextTask : task));
            onChange?.(nextTasks);
        },
        [onChange, tasks]
    );

    const deleteTask = useCallback(
        (index) => {
            onChange?.(tasks.filter((_, taskIndex) => taskIndex !== index));
        },
        [onChange, tasks]
    );

    const addTask = useCallback(() => {
        const value = draft.trim();
        if (!value) return;

        onChange?.([...tasks, { text: value, desc: draftDesc.trim(), done: false }]);
        setDraft('');
        setDraftDesc('');
    }, [draft, draftDesc, onChange, tasks]);

    const statusCount = tasks.filter((task) => task.done).length;
    const taskTotal = tasks.length || 1;

    return (
        <div className="block-widget">
            <div className="todo-progress-container">
                <div className="todo-progress-header">
                    <div className="title-with-icon success">
                        <CheckCircle2 size={16} />
                        <h3 className="widget-title">Next Steps</h3>
                    </div>
                    <span>{statusCount} of {tasks.length}</span>
                </div>
                <div className="todo-progress-segments">
                    {Array.from({ length: Math.max(tasks.length, 8) }).map((_, index) => (
                        <div 
                            key={index} 
                            className={`todo-progress-segment ${index < statusCount ? 'active' : ''}`} 
                        />
                    ))}
                </div>
            </div>

            <div className="todo-list">
                {tasks.map((task, index) => (
                    <div key={`${task.text}-${index}`} className="task-item">
                        <input 
                            type="checkbox" 
                            className="circular-checkbox"
                            checked={task.done} 
                            disabled={!editable} 
                            onChange={(event) => updateTask(index, { ...task, done: event.target.checked })} 
                        />
                        <div className="todo-item-content">
                            <input
                                type="text"
                                className="todo-item-text"
                                value={task.text}
                                readOnly={!editable}
                                placeholder="Task title"
                                onChange={(event) => updateTask(index, { ...task, text: event.target.value })}
                            />
                            <input
                                type="text"
                                className="todo-item-desc"
                                value={task.desc || ''}
                                readOnly={!editable}
                                placeholder="Add description..."
                                onChange={(event) => updateTask(index, { ...task, desc: event.target.value })}
                            />
                        </div>
                        {editable ? (
                            <button type="button" className="todo-delete" onClick={() => deleteTask(index)}>
                                <Trash2 size={16} />
                            </button>
                        ) : null}
                    </div>
                ))}
            </div>

            {editable ? (
                <div className="todo-add-row" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            placeholder="Add task title..."
                            value={draft}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd' }}
                            onChange={(event) => setDraft(event.target.value)}
                        />
                        <button type="button" className="save-button" style={{ width: 'auto', padding: '8px 16px' }} onClick={addTask}>
                            <Plus size={16} />
                            <span>Add</span>
                        </button>
                    </div>
                    <input
                        type="text"
                        placeholder="Add description (optional)..."
                        value={draftDesc}
                        style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px' }}
                        onChange={(event) => setDraftDesc(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                addTask();
                            }
                        }}
                    />
                </div>
            ) : (
                <span className="file-meta">This block becomes interactive from the dashboard.</span>
            )}
        </div>
    );
});

TodoWidget.displayName = 'TodoWidget';

export default TodoWidget;
