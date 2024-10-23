import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './ComissionCalculator.css';
import { format } from 'date-fns';
import Timeline from './Timeline';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// Tip za period sprečenosti

interface Period {
  startDate: Date | null; // Datum početka
  endDate: Date | null;   // Datum završetka
}

const calculateShouldSendToCommission = (periods: Period[]) => {
  let totalDays = 0;
  let continuousDays = 0;

  const daysBetween = (start: Date, end: Date) => {
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  periods.forEach((period, index) => {
    if (period.startDate && period.endDate) {
      const periodDays = daysBetween(period.startDate, period.endDate);
      totalDays += periodDays;

      if (index > 0) {
        const prevPeriod = periods[index - 1];
        if (prevPeriod.endDate && period.startDate) {
          const gap = daysBetween(prevPeriod.endDate, period.startDate);

          if (gap <= 6) {
            continuousDays += periodDays;
          } else {
            continuousDays = periodDays;
          }
        }
      } else {
        continuousDays = periodDays;
      }
    }
  });

  // Usled 30 dana kontinuirane sprečenosti ili 30 dana u roku od 45 dana
  return continuousDays >= 30 || (totalDays >= 30 && periods.length <= 45);
};

const CommissionCalculator: React.FC = () => {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [newPeriod, setNewPeriod] = useState<Period>({ startDate: null, endDate: null });
  const [result, setResult] = useState<string | null>(null);

  const addPeriod = () => {
    const today = new Date();

    // Check if startDate is not in the future
    if (newPeriod.startDate && newPeriod.startDate > today) {
        toast("Start date cannot be in the future.");
        return;
    }

    // Check if endDate is not older than startDate
    if (newPeriod.startDate && newPeriod.endDate && newPeriod.endDate < newPeriod.startDate) {
        toast("End date cannot be older than start date.");
        return;
    }

    // If validation passes, add the period
    if (newPeriod.startDate && newPeriod.endDate) {
        setPeriods([...periods, newPeriod]);
        setNewPeriod({ startDate: null, endDate: null });
    }else{
      toast("Please select start and end dates.");
    }
};

  const restartPeriod = () => {
    setPeriods([]);
  };

  const calculate = () => {
    const shouldSend = calculateShouldSendToCommission(periods);
    setResult(shouldSend ? "Osigurani treba na komisiju." : "Osigurani ne treba na komisiju.");
  };

  const removePeriod = (indexToRemove: number) => {
    setPeriods(periods.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="container mt-5">
      <h1 className="text-primary mb-4">Kalkulator za komisiju</h1>

      <div className="mb-4">
        <h2 className="h5">Unesite period sprečenosti za rad:</h2>
        <div className="dates mb-2">
          <DatePicker
            selected={newPeriod.startDate}
            onChange={(date: Date | null) => {
              if (date !== null) {
                setNewPeriod({ ...newPeriod, startDate: date });
              }
            }}
            dateFormat="dd/MM/yyyy" // Format to display DD/MM/YYYY
            className="form-control mb-2"
            placeholderText="Početni datum"
          />

          <DatePicker
            selected={newPeriod.endDate}
            onChange={(date: Date | null) => {
              if (date !== null) {
                setNewPeriod({ ...newPeriod, endDate: date });
              }
            }}
            dateFormat="dd/MM/yyyy" // Format to display DD/MM/YYYY
            className="form-control mb-2"
            placeholderText="Krajnji datum"
          />

        </div>
        <button className="btn btn-primary" onClick={addPeriod}>Dodaj period</button>
        <button className="btn btn-warning m-2" onClick={restartPeriod}>Restart</button>
      </div>

      <div className="mb-4">
        <h2 className="h5">Periodi sprečenosti:</h2>
          <Timeline periods={periods}></Timeline>
        <ul className="list-group">
        {periods.map((period, index) => (
        <li key={index} className="list-group-item d-flex justify-content-between align-items-center periods">
          <span>
            Od {period.startDate ? format(period.startDate, 'dd/MM/yyyy') : ''} do {period.endDate ? format(period.endDate, 'dd/MM/yyyy') : ''}
          </span>
          <button className="btn btn-danger btn-sm" onClick={() => removePeriod(index)}>
            X
          </button>
        </li>
      ))}
        </ul>
      </div>

      <button className="btn btn-success" onClick={calculate}>Izračunaj da li treba na komisiju</button>

      {result && <h3 className="mt-4 text-success">Rezultat: {result}</h3>}
      <ToastContainer />
    </div>
  );
};

export default CommissionCalculator;
