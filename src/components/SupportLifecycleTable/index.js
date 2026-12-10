import React, { useEffect, useState } from 'react';
import data from '@site/src/data/supportLifecycles.json';
import styles from './styles.module.css';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function ordinal(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

// Dates are compared as YYYY-MM-DD strings, so no timezone shifts.
function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${ordinal(d)} ${MONTHS[m - 1]} ${y}`;
}

function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// The static build fixes "today" at build time; after the page loads it
// re-renders with the reader's date so the tables never go stale.
function useToday() {
  const [today, setToday] = useState(todayIso);
  useEffect(() => setToday(todayIso()), []);
  return today;
}

function statusOf(v, today) {
  if (v.release > today) return 'upcoming';
  if (v.endOfLife <= today) return 'eol';
  return 'active';
}

function DateCell({ date, today }) {
  const past = date < today;
  return (
    <td className={past ? styles.past : undefined} title={past ? 'Passed' : undefined}>
      {formatDate(date)}
    </td>
  );
}

export default function SupportLifecycleTable({ status }) {
  const today = useToday();
  const rows = data.versions
    .filter((v) => statusOf(v, today) === status)
    .sort((a, b) => a.version - b.version);

  if (rows.length === 0) {
    return <p><em>None at the moment.</em></p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Version</th>
          <th>Release Date</th>
          <th>Type</th>
          <th>End of Standard Support</th>
          <th>End-of-Life</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((v) => (
          <tr key={v.version}>
            <td>{v.version}</td>
            <DateCell date={v.release} today={today} />
            <td>{v.type}</td>
            <DateCell date={v.endOfSupport} today={today} />
            <DateCell date={v.endOfLife} today={today} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
