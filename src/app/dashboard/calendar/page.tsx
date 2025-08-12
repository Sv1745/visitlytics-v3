import { PageHeader } from '@/components/dashboard/page-header';
import { CalendarView } from '@/components/dashboard/calendar-view';

export default function CalendarPage() {
  return (
    <>
      <PageHeader title="Calendar" />
      <CalendarView />
    </>
  );
}
