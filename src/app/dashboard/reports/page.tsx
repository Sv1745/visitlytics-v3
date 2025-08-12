'use client';
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Download, FileText, Loader2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { fetchCompanies, fetchCustomers, fetchVisits } from "@/app/actions";
import { useState, useEffect } from "react";
import type { Company, Customer, Visit } from "@/lib/types";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { companyTypes, visitActions } from "@/lib/data";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

export default function ReportsPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState('all');
  const [selectedCompanyType, setSelectedCompanyType] = useState('all');
  const [selectedActionType, setSelectedActionType] = useState('all');
  
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const [companyRes, customerRes, visitRes] = await Promise.all([
        fetchCompanies(),
        fetchCustomers(),
        fetchVisits()
      ]);
      
      if (companyRes.success && companyRes.data) setCompanies(companyRes.data);
      else setError(companyRes.error);

      if (customerRes.success && customerRes.data) setCustomers(customerRes.data);
      else setError(err => (err ? err + ", " : "") + customerRes.error);

      if (visitRes.success && visitRes.data) setVisits(visitRes.data);
      else setError(err => (err ? err + ", " : "") + visitRes.error);

      setIsLoading(false);
    }
    loadData();
  }, [])

  const filteredCustomers = selectedCompany === 'all' 
    ? customers 
    : customers.filter(c => c.companyId === selectedCompany);

  const filteredVisits = visits.filter(visit => {
    const visitDate = new Date(visit.visitDate);
    const inDateRange = dateRange?.from && dateRange?.to 
      ? visitDate >= dateRange.from && visitDate <= dateRange.to
      : true;
    
    const company = companies.find(c => c.id === visit.companyId);

    return inDateRange &&
      (selectedCompany === 'all' || visit.companyId === selectedCompany) &&
      (selectedCustomer === 'all' || visit.customerId === selectedCustomer) &&
      (selectedCompanyType === 'all' || company?.type === selectedCompanyType) &&
      (selectedActionType === 'all' || visit.action === selectedActionType);
  });

  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || 'N/A';
  const getCompanyName = (id: string) => companies.find(c => c.id === id)?.name || 'N/A';
  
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
              <AlertDescription>{error}</AlertDescription>
          </Alert>
      )
  }

  return (
    <>
      <PageHeader title="Export Reports" />
      <Card>
        <CardHeader>
          <CardTitle>Filter Options</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Date Range</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid gap-2">
            <label htmlFor="company" className="text-sm font-medium">Company</label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger>
                <SelectValue placeholder="All companies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All companies</SelectItem>
                {companies.map(company => (
                  <SelectItem key={company.id} value={company.id}>{company.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <label htmlFor="customer" className="text-sm font-medium">Customer</label>
            <Select value={selectedCustomer} onValueChange={setSelectedCustomer} disabled={selectedCompany === 'all'}>
              <SelectTrigger>
                <SelectValue placeholder="All customers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All customers</SelectItem>
                 {filteredCustomers.map(customer => (
                  <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <label htmlFor="company-type" className="text-sm font-medium">Company Type</label>
            <Select value={selectedCompanyType} onValueChange={setSelectedCompanyType}>
              <SelectTrigger>
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {companyTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
           <div className="grid gap-2">
            <label htmlFor="action-type" className="text-sm font-medium">Action Type</label>
            <Select value={selectedActionType} onValueChange={setSelectedActionType}>
              <SelectTrigger>
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                {visitActions.map(action => (
                  <SelectItem key={action} value={action}>{action}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
         <CardFooter className="flex-col items-start gap-4">
            <p className="text-sm text-muted-foreground">{filteredVisits.length} visit(s) match your criteria</p>
            <div>
                <Button variant="outline" className="gap-1" disabled={filteredVisits.length === 0}>
                    <FileText className="h-4 w-4" />
                    Export to CSV
                </Button>
                 <Button variant="outline" className="gap-1 ml-2" disabled={filteredVisits.length === 0}>
                    <Download className="h-4 w-4" />
                    Export to PDF
                </Button>
            </div>
        </CardFooter>
      </Card>
       <Card className="mt-6">
        <CardHeader>
            <CardTitle>Preview ({filteredVisits.length} visits)</CardTitle>
        </CardHeader>
        <CardContent>
            {filteredVisits.length > 0 ? (
                 <div className="border rounded-lg">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted">
                            <tr>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Company</th>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Action</th>
                                <th className="p-4 font-medium">Summary</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredVisits.map(visit => (
                                <tr key={visit.id} className="border-b">
                                    <td className="p-4">{format(new Date(visit.visitDate), 'PPP')}</td>
                                    <td className="p-4">{getCompanyName(visit.companyId)}</td>
                                    <td className="p-4">{getCustomerName(visit.customerId)}</td>
                                    <td className="p-4"><Badge variant="outline">{visit.action}</Badge></td>
                                    <td className="p-4 max-w-sm truncate">{visit.summary}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">No visits found.</p>
                    <p className="text-sm text-muted-foreground">Adjust your filter criteria to see visits</p>
                </div>
            )}
        </CardContent>
      </Card>
    </>
  )
}
