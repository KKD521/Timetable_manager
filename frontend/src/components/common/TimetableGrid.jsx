// src/components/common/TimetableGrid.jsx
import { DAYS } from '../../utils/constants';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const SUBJECT_COLORS = [
  { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-800', sub: 'text-blue-600' },
  { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-800', sub: 'text-green-600' },
  { bg: 'bg-purple-50', border: 'border-purple-500', text: 'text-purple-800', sub: 'text-purple-600' },
  { bg: 'bg-orange-50', border: 'border-orange-500', text: 'text-orange-800', sub: 'text-orange-600' },
  { bg: 'bg-pink-50', border: 'border-pink-500', text: 'text-pink-800', sub: 'text-pink-600' },
  { bg: 'bg-teal-50', border: 'border-teal-500', text: 'text-teal-800', sub: 'text-teal-600' },
  { bg: 'bg-indigo-50', border: 'border-indigo-500', text: 'text-indigo-800', sub: 'text-indigo-600' },
  { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-800', sub: 'text-yellow-600' },
];

// Map subject name → consistent color
const colorMap = {};
let colorIdx = 0;
function getSubjectColor(subjectName) {
  if (!colorMap[subjectName]) {
    colorMap[subjectName] = SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length];
    colorIdx++;
  }
  return colorMap[subjectName];
}

function TimetableCell({ entry }) {
  if (!entry) {
    return <td className="border border-gray-100 p-2 min-w-[130px]" />;
  }
  const c = getSubjectColor(entry.subject);
  return (
    <td className="border border-gray-100 p-1.5 min-w-[130px] align-top">
      <div className={`${c.bg} border-l-4 ${c.border} rounded-r-lg px-2 py-1.5 h-full`}>
        <p className={`font-semibold text-xs leading-tight ${c.text}`}>{entry.subject}</p>
        {entry.teacher && <p className="text-gray-500 text-xs mt-0.5">{entry.teacher}</p>}
        {entry.room && (
          <p className={`text-xs mt-0.5 flex items-center gap-0.5 ${c.sub}`}>
            <LocationOnIcon style={{ fontSize: 10 }} />
            {entry.room}
          </p>
        )}
      </div>
    </td>
  );
}

export function TimetableGrid({ timetable, days = DAYS }) {
  if (!timetable?.slots) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400">
        <p>No timetable data available</p>
      </div>
    );
  }

  const timeSlots = Object.keys(timetable.slots);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-100 px-4 py-3 text-left text-gray-600 font-semibold text-xs uppercase tracking-wide min-w-[90px]">
              Time
            </th>
            {days.map(day => (
              <th key={day} className="border border-gray-100 px-3 py-3 text-center text-gray-700 font-semibold text-sm min-w-[130px]">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timeSlots.map(slot => {
            const slotData = timetable.slots[slot];

            // Break row
            if (typeof slotData === 'string') {
              return (
                <tr key={slot} className="bg-gray-50">
                  <td className="border border-gray-100 px-4 py-2 text-gray-500 text-xs font-medium">
                    {slot}
                  </td>
                  <td
                    colSpan={days.length}
                    className="border border-gray-100 text-center text-gray-400 text-xs font-semibold tracking-[0.25em] py-2"
                  >
                    {slotData}
                  </td>
                </tr>
              );
            }

            return (
              <tr key={slot} className="hover:bg-gray-50/50 transition-colors">
                <td className="border border-gray-100 px-4 py-3 text-gray-600 text-xs font-medium whitespace-nowrap">
                  {slot}
                </td>
                {days.map(day => (
                  <TimetableCell key={day} entry={slotData?.[day] || null} />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
