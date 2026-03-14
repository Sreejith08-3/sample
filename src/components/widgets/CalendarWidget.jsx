import React, { memo, useCallback } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const CalendarWidget = memo(({ selectedDate = null, editable = false, onChange }) => {
    const value = selectedDate ? new Date(selectedDate) : new Date();

    const handleChange = useCallback(
        (nextValue) => {
            onChange?.(nextValue instanceof Date ? nextValue.toISOString() : null);
        },
        [onChange]
    );

    return (
        <div className="block-widget calendar-shell">
            <h3 className="widget-title">Calendar</h3>
            <Calendar onChange={editable ? handleChange : undefined} value={value} />
        </div>
    );
});

CalendarWidget.displayName = 'CalendarWidget';

export default CalendarWidget;
