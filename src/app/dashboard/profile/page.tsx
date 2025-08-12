import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile" />
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
          <CardDescription>This is your profile page. More features coming soon!</CardDescription>
        </CardHeader>
        <CardContent>
          <p>User details will be displayed here.</p>
        </CardContent>
      </Card>
    </>
  );
}
