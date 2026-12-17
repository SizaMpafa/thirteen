import { useState, useEffect } from 'react';
import { theme } from '../constants/theme';
import { getMonthName } from '../constants/months';
import { useCalendar } from '../hooks/useCalendar';
import { useMediaQuery } from '../hooks/useMediaQuery';

interface YearViewProps {
  initialYear?: number;
}

const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function YearView({ initialYear }: YearViewProps) {
  const { getYearMonths, isInitialized, today } = useCalendar();
  const [year, setYear] = useState(initialYear || 2027);
  const [months, setMonths] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isMobile = useMediaQuery('(max-width: 768px)');
  const gridCols = isMobile ? 3 : 4;

  useEffect(() => {
    if (today && !initialYear) {
      setYear(today.year);
    }
  }, [today, initialYear]);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      if (!isInitialized) {
        setLoading(true);
        return;
      }
      try {
        const data = getYearMonths(year);
        if (isMounted) {
          setMonths(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading year months:', err);
        setTimeout(() => {
          if (isMounted) {
            try {
              const retryData = getYearMonths(year);
              setMonths(retryData);
              setLoading(false);
            } catch (_) {
              setLoading(false);
            }
          }
        }, 200);
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
  }, [year, isInitialized, getYearMonths]);

  const handlePrevYear = () => setYear(y => y - 1);
  const handleNextYear = () => setYear(y => y + 1);
  const handleToday = () => {
    if (today) {
      setYear(today.year);
    }
  };

  const isToday = (month: number, day: number, y: number) => {
    if (!today) return false;
    return today.year === y && today.month === month && today.day === day;
  };

  if (loading || !isInitialized) {
    return (
      <div style={{ color: theme.text, padding: '40px', textAlign: 'center' }}>
        Loading year data...
      </div>
    );
  }

  if (months.length === 0) {
    return (
      <div style={{ color: theme.text, padding: '40px', textAlign: 'center' }}>
        No data available for this year.
      </div>
    );
  }

  const renderMonthGrid = (monthData: any) => {
    const { month, year: y, days, firstDayOfWeek } = monthData;
    const monthName = getMonthName(month);
    const isCurrentMonth =
      today && today.year === y && today.month === month;

    const weeks: (number | null)[][] = [];
    let currentWeek: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) currentWeek.push(null);
    for (const day of days) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }
    // Pad to 6 weeks so every month card aligns cleanly in the 4-row grid
    while (weeks.length < 6) {
      weeks.push([null, null, null, null, null, null, null]);
    }

    return (
      <div
        key={month}
        style={{
          ...styles.monthCard,
          ...(isCurrentMonth ? styles.currentMonthCard : {}),
        }}
      >
        <div
          style={{
            ...styles.monthTitle,
            fontSize: isMobile ? '0.72rem' : '0.95rem',
          }}
        >
          {monthName} {y}
        </div>
        <div
          style={{
            ...styles.grid,
            fontSize: isMobile ? '0.58rem' : '0.75rem',
          }}
        >
          {WEEKDAY_SHORT.map(wd => (
            <div key={wd} style={styles.weekdayHeader}>
              {wd}
            </div>
          ))}
          {weeks.flat().map((day, idx) => {
            const isTodayDate = day !== null && isToday(month, day, y);
            return (
              <div
                key={idx}
                style={{
                  ...styles.dayCell,
                  opacity: day ? 1 : 0,
                  ...(isTodayDate ? styles.todayCell : {}),
                }}
              >
                {day || ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={handlePrevYear} style={styles.navButton}>
          ‹
        </button>
        <span style={styles.yearLabel}>{year}</span>
        <button onClick={handleNextYear} style={styles.navButton}>
          ›
        </button>
        <button onClick={handleToday} style={styles.todayButton}>
          Today
        </button>
      </div>

      <div
        style={{
          ...styles.gridContainer,
          gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
          gridTemplateRows: isMobile
            ? 'repeat(4, minmax(0, 1fr))'
            : 'repeat(3, minmax(0, 1fr))',
          gap: isMobile ? '5px' : '10px',
        }}
      >
        {months.map(renderMonthGrid)}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: 'calc(100dvh - 84px)', // fits above your bottom navbar
    maxHeight: 'calc(100dvh - 84px)',
    padding: '6px 8px 8px',
    boxSizing: 'border-box' as const,
    color: theme.text,
    maxWidth: '1200px',
    margin: '0 auto',
    overflow: 'hidden',
  },
  header: {
    position: 'sticky' as const,
    top: 0,
    zIndex: 50,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '12px',
    padding: '6px 10px',
    marginBottom: '6px',
    backgroundColor: 'rgba(24, 10, 18, 0.82)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '12px',
    border: `1px solid ${theme.borderFuture}`,
    flexShrink: 0,
  },
  yearLabel: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: theme.gold,
    minWidth: '72px',
    textAlign: 'center' as const,
    lineHeight: 1,
  },
  navButton: {
    background: 'transparent',
    border: `1px solid ${theme.borderFuture}`,
    color: theme.text,
    fontSize: '1.2rem',
    padding: '4px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    lineHeight: 1,
  },
  todayButton: {
    background: theme.gold,
    border: 'none',
    color: '#1a1a2e',
    padding: '6px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.85rem',
  },
  gridContainer: {
    display: 'grid',
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  monthCard: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '10px',
    padding: '4px 3px',
    border: `1px solid ${theme.borderFuture}`,
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: 0,
    height: '100%',
    boxSizing: 'border-box' as const,
    overflow: 'hidden',
  },
  currentMonthCard: {
    border: `1px solid ${theme.gold}`,
    backgroundColor: 'rgba(245, 158, 11, 0.10)',
    boxShadow: '0 0 12px rgba(245, 158, 11, 0.25)',
  },
  monthTitle: {
    textAlign: 'center' as const,
    fontWeight: 'bold',
    color: theme.gold,
    marginBottom: '2px',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: 1.2,
    flexShrink: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gridAutoRows: 'minmax(0, 1fr)',
    gap: '0px',
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
  },
  weekdayHeader: {
    textAlign: 'center' as const,
    fontWeight: 'bold',
    opacity: 0.6,
    fontSize: '0.72em',
    lineHeight: 1,
  },
  dayCell: {
    textAlign: 'center' as const,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    borderRadius: '50%',
  },
  todayCell: {
    backgroundColor: theme.gold,
    color: '#1a1a2e',
    fontWeight: 'bold',
    borderRadius: '50%',
    width: '1.35em',
    height: '1.35em',
    margin: '0 auto',
    boxShadow: '0 0 6px rgba(245, 158, 11, 0.9)',
  },
};