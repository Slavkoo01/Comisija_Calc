import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

// Tip za period sprečenosti
interface Period {
  startDate: string; // Datum početka
  endDate: string;   // Datum završetka
}

const calculateShouldSendToCommission = (periods: Period[]) => {
  let totalDays = 0;
  let continuousDays = 0;

  const daysBetween = (start: string, end: string) => {
    return Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24));
  };

  periods.forEach((period, index) => {
    const periodDays = daysBetween(period.startDate, period.endDate);
    totalDays += periodDays;

    if (index > 0) {
      const prevPeriod = periods[index - 1];
      const gap = daysBetween(prevPeriod.endDate, period.startDate);

      if (gap <= 6) {
        continuousDays += periodDays;
      } else {
        continuousDays = periodDays;
      }
    } else {
      continuousDays = periodDays;
    }
  });

  // Usled 30 dana kontinuirane sprečenosti ili 30 dana u roku od 45 dana
  return continuousDays >= 30 || (totalDays >= 30 && periods.length <= 45);
};

const CommissionCalculator: React.FC = () => {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [newPeriod, setNewPeriod] = useState<Period>({ startDate: '', endDate: '' });
  const [result, setResult] = useState<string | null>(null);

  const addPeriod = () => {
    setPeriods([...periods, newPeriod]);
    setNewPeriod({ startDate: '', endDate: '' });
  };

  const calculate = () => {
    const shouldSend = calculateShouldSendToCommission(periods);
    setResult(shouldSend ? "Osigurani treba na komisiju." : "Osigurani ne treba na komisiju.");
  };

  return (
    <div className="container mt-5">
      <h1 className="text-primary mb-4">Kalkulator za komisiju</h1>

      <div className="mb-4">
        <h2 className="h5">Unesite period sprečenosti za rad:</h2>
        <div className="mb-2">
          <input 
            type="date" 
            className="form-control mb-2"
            value={newPeriod.startDate} 
            onChange={(e) => setNewPeriod({ ...newPeriod, startDate: e.target.value })} 
            placeholder="Početni datum" 
          />
          <input 
            type="date" 
            className="form-control mb-2"
            value={newPeriod.endDate} 
            onChange={(e) => setNewPeriod({ ...newPeriod, endDate: e.target.value })} 
            placeholder="Krajnji datum" 
          />
        </div>
        <button className="btn btn-primary" onClick={addPeriod}>Dodaj period</button>
      </div>

      <div className="mb-4">
        <h2 className="h5">Periodi sprečenosti:</h2>
        <ul className="list-group">
          {periods.map((period, index) => (
            <li key={index} className="list-group-item">
              Od {period.startDate} do {period.endDate}
            </li>
          ))}
        </ul>
      </div>

      <button className="btn btn-success" onClick={calculate}>Izračunaj da li treba na komisiju</button>

      {result && <h3 className="mt-4 text-success">Rezultat: {result}</h3>}
    </div>
  );
};

export default CommissionCalculator;
