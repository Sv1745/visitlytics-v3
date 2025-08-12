import { PageHeader } from '@/components/dashboard/page-header';
import { DashboardOverview } from '@/components/dashboard/overview';

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <DashboardOverview />
    </>
  );
}
