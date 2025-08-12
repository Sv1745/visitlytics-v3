import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
       <Card>
        <CardHeader>
          <CardTitle>Application Settings</CardTitle>
          <CardDescription>Manage your application settings here. More options coming soon!</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Settings form will be available here.</p>
        </CardContent>
      </Card>
    </>
  );
}
