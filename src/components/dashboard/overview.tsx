"use client"

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts"
import { Bell, Building2, Users, Plane, ClipboardList, AlertCircle, Calendar, CheckCircle, Loader2 } from "lucide-react"

import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { fetchCompanies, fetchVisits, fetchCustomers, fetchRequirements } from '@/app/actions';
import type { Company, Visit, Customer, Requirement } from '@/lib/types';
import { isToday, isPast } from 'date-fns';
import { Alert, AlertTitle } from '../ui/alert';

export function DashboardOverview() {
  const { toast } = useToast();
  const [data, setData] = useState<{
    companies: Company[],
    visits: Visit[],
    customers: Customer[],
    requirements: Requirement[],
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);
      const [companyRes, visitRes, customerRes, reqRes] = await Promise.all([
        fetchCompanies(),
        fetchVisits(),
        fetchCustomers(),
        fetchRequirements(),
      ]);

      const errors = [companyRes.error, visitRes.error, customerRes.error, reqRes.error].filter(Boolean);

      if (errors.length > 0) {
        setError(`Failed to load dashboard data: ${errors.join(', ')}`);
      } else {
        setData({
          companies: companyRes.data,
          visits: visitRes.data,
          customers: customerRes.data,
          requirements: reqRes.data,
        });
      }
      setIsLoading(false);
    }
    loadDashboardData();
  }, []);

  const companyTypeData = data?.companies.reduce((acc, company) => {
    const type = company.type;
    if (!acc[type]) {
      acc[type] = { name: type, count: 0 };
    }
    acc[type].count++;
    return acc;
  }, {} as Record<string, { name: string, count: number }> ) || {};

  const visitActionData = data?.visits.reduce((acc, visit) => {
    const action = visit.action;
    if (!acc[action]) {
      acc[action] = { name: action, value: 0 };
    }
    acc[action].value++;
    return acc;
  }, {} as Record<string, { name: string, value: number }>) || {};

  const followUps = data?.visits.filter(v => v.status === 'Scheduled' && v.nextFollowUp) || [];
  const overdueFollowUps = followUps.filter(v => v.nextFollowUp && isPast(new Date(v.nextFollowUp)) && !isToday(new Date(v.nextFollowUp))).length;
  const todayFollowUps = followUps.filter(v => v.nextFollowUp && isToday(new Date(v.nextFollowUp))).length;
  const upcomingFollowUps = followUps.filter(v => v.nextFollowUp && !isPast(new Date(v.nextFollowUp)) && !isToday(new Date(v.nextFollowUp))).length;

  useEffect(() => {
    if (todayFollowUps > 0) {
      toast({
        title: "You have follow-ups today!",
        description: `You have ${todayFollowUps} item(s) to follow up on today.`,
      })
    }
  }, [todayFollowUps, toast]);

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-96">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    )
  }

  if (error) {
      return (
          <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <CardDescription>{error}</CardDescription>
          </Alert>
      )
  }

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.companies.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.customers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.visits.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requirements</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.requirements.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Follow-up Analysis</CardTitle>
          <CardDescription>Overview of your scheduled follow-ups.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-4 rounded-lg border p-4">
                <AlertCircle className="h-6 w-6 text-destructive" />
                <div>
                    <p className="font-semibold">Overdue</p>
                    <p className="text-2xl font-bold">{overdueFollowUps}</p>
                </div>
            </div>
            <div className="flex items-start gap-4 rounded-lg border p-4">
                <Bell className="h-6 w-6 text-yellow-500" />
                <div>
                    <p className="font-semibold">Today</p>
                    <p className="text-2xl font-bold">{todayFollowUps}</p>
                </div>
            </div>
            <div className="flex items-start gap-4 rounded-lg border p-4">
                <Calendar className="h-6 w-6 text-blue-500" />
                <div>
                    <p className="font-semibold">Upcoming</p>
                    <p className="text-2xl font-bold">{upcomingFollowUps}</p>
                </div>
            </div>
            <div className="flex items-start gap-4 rounded-lg border p-4">
                <CheckCircle className="h-6 w-6 text-green-500" />
                <div>
                    <p className="font-semibold">Total Scheduled</p>
                    <p className="text-2xl font-bold">{followUps.length}</p>
                </div>
            </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Company Type Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={Object.values(companyTypeData)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Visit Action Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                 <Tooltip cursor={{ fill: "hsl(var(--muted))" }} />
                <Pie data={Object.values(visitActionData)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                  {
                    Object.values(visitActionData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))
                  }
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
