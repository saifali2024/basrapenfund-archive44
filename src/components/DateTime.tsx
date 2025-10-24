import { useState, useEffect } from 'react';

export const DateTime = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-left absolute top-4 left-4 rtl:right-auto">
      <div className="text-lg font-semibold text-primary">
        {date.toLocaleDateString('ar-IQ', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </div>
      <div className="text-md text-secondary">
        {date.toLocaleTimeString('ar-IQ')}
      </div>
    </div>
  );
};