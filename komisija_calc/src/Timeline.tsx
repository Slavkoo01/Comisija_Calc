import React from 'react';
import './Timeline.css';

// Period type, each period has a start and end date or null
interface Period {
    startDate: Date | null;
    endDate: Date | null;
}

// Component Props: periods is the array of absence periods
interface TimelineProps {
    periods: Period[];
}

const Timeline: React.FC<TimelineProps> = ({ periods }) => {
    const totalDays = 40;

    // Helper function to check if a date is within an absent period
    const isInAbsentPeriod = (date: Date, periods: Period[]) => {
        return periods.some(
            (period) => 
                period.startDate && 
                period.endDate &&
                date >= period.startDate && date <= period.endDate // check range from startDate to endDate inclusive
        );
    };

    // Create an array of dates for the last 40 days
    const today = new Date();
    const daysArray = Array.from({ length: totalDays }, (_, i) => {
        const day = new Date();
        day.setDate(today.getDate() - i);
        return day;
    }).reverse();

    return (
        <div>
            <div className="timeline">
                {daysArray.map((day, index) => (
                    <div
                        key={index}
                        className={`day ${isInAbsentPeriod(day, periods) ? 'absent' : ''} ${index % 5 === 4 ? 'day5' : ''}`}
                    ></div>
                ))}
            </div>
            
            <div className="date-labels">
                {daysArray.map((day, index) => (
                    <div key={index} className="date-label">
                        {index % 5 === 4 ? day.toLocaleDateString('en-GB') : ''}
                        {index === 0 ? day.toLocaleDateString('en-GB') : ''}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Timeline;
