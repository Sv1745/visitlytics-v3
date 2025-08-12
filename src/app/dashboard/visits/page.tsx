"use client"
import { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import type { Visit, Customer, Company } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, MoreHorizontal, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Input } from '@/components/ui/input';
import { format, isFuture, isPast } from 'date-fns';
import { SuggestActionsButton } from '@/components/ai/suggest-actions-button';
import { VisitForm } from '@/components/dashboard/visit-form';
import { useDialogStore } from '@/hooks/use-dialog-store';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { fetchVisits, fetchCustomers, fetchCompanies, removeVisit } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { visitActions } from '@/lib/data';


export default function VisitsPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filterCompany, setFilterCompany] = useState('all');
  const [filterCustomer, setFilterCustomer] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const { open, type, onOpen, onClose } = useDialogStore();
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const { toast } = useToast();
  
  const isModalOpen = open && (type === 'createVisit' || type === 'editVisit' || type === 'viewVisit');
  
  useEffect(() => {
    async function loadData() {
        setIsLoading(true);
        const [visitResult, customerResult, companyResult] = await Promise.all([
            fetchVisits(),
            fetchCustomers(),
            fetchCompanies()
        ]);

        if (visitResult.success && visitResult.data) {
            setVisits(visitResult.data.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime()));
        } else {
            setError(visitResult.error);
        }
        
        if (customerResult.success && customerResult.data) {
            setCustomers(customerResult.data);
        } else {
            setError(error => (error ? error + ", " : "") + customerResult.error);
        }

        if (companyResult.success && companyResult.data) {
            setCompanies(companyResult.data);
        } else {
            setError(error => (error ? error + ", " : "") + companyResult.error);
        }
        setIsLoading(false);
    }
    loadData();
  }, [open, error]);
  
  const getCustomerName = (customerId: string) => customers.find(c => c.id === customerId)?.name || 'N/A';
  const getCompanyName = (companyId: string) => companies.find(c => c.id === companyId)?.name || 'N/A';

  const handleAddVisit = () => {
    setSelectedVisit(null);
    onOpen('createVisit');
  }

  const handleEditVisit = (visit: Visit) => {
    setSelectedVisit(visit);
    onOpen('editVisit', { visit });
  }
  
  const handleViewVisit = (visit: Visit) => {
    setSelectedVisit(visit);
    onOpen('viewVisit', { visit });
  }

  const handleDeleteVisit = async (id: string) => {
    const result = await removeVisit(id);
    if (result.success) {
      toast({ title: "Visit deleted successfully" });
      setVisits(visits.filter(v => v.id !== id));
    } else {
       toast({ variant: "destructive", title: "Error", description: result.error });
    }
  }

  const { activeVisits, historyVisits } = useMemo(() => {
    const active = visits.filter(v => v.nextFollowUp && (isFuture(new Date(v.nextFollowUp)) || v.status === 'Scheduled'));
    const history = visits.filter(v => !active.includes(v));
    return { activeVisits: active, historyVisits: history };
  }, [visits]);

  const filteredVisits = (visitList: Visit[]) => visitList.filter(visit => {
    return (filterCompany === 'all' || visit.companyId === filterCompany) &&
           (filterCustomer === 'all' || visit.customerId === filterCustomer) &&
           (filterAction === 'all' || visit.action === filterAction) &&
           (filterStatus === 'all' || visit.status === filterStatus)
  });

  const renderVisitTable = (visitList: Visit[], emptyMessage: string) => (
     <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Visit Date</TableHead>
              <TableHead>Next Follow-up</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visitList.length > 0 ? visitList.map(visit => (
              <TableRow key={visit.id}>
                <TableCell className="font-medium">{getCustomerName(visit.customerId)}</TableCell>
                <TableCell>{getCompanyName(visit.companyId)}</TableCell>
                <TableCell>{format(new Date(visit.visitDate), 'PPP')}</TableCell>
                <TableCell>{visit.nextFollowUp ? format(new Date(visit.nextFollowUp), 'PPP') : 'N/A'}</TableCell>
                <TableCell>
                  <Badge variant={visit.status === 'Completed' ? 'default' : visit.status === 'Cancelled' ? 'destructive' : 'outline'}>
                    {visit.status}
                  </Badge>
                </TableCell>
                <TableCell>{visit.action}</TableCell>
                <TableCell>
                   <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEditVisit(visit)}>Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewVisit(visit)}>View Details</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <SuggestActionsButton visit={visit} allVisits={visits} customers={customers} companies={companies} />
                          <DropdownMenuSeparator />
                           <AlertDialogTrigger asChild>
                              <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
                           </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the visit record.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteVisit(visit.id)}>Continue</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                   </AlertDialog>
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={7} className="text-center h-24">{emptyMessage}</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
  )

  return (
    <>
      <PageHeader title="Visits">
        <Button size="sm" className="gap-1" onClick={handleAddVisit}>
          <PlusCircle className="h-4 w-4" />
          Add Visit
        </Button>
      </PageHeader>
      
      <Dialog open={isModalOpen} onOpenChange={onClose}>
        <DialogContent>
           <VisitForm visit={selectedVisit} viewOnly={type === 'viewVisit'} />
        </DialogContent>
      </Dialog>
      
      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && error && (
        <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!isLoading && !error && (
        <Tabs defaultValue="active">
            <div className='flex justify-between items-center mb-4'>
                <TabsList>
                    <TabsTrigger value="active">Active Visits ({activeVisits.length})</TabsTrigger>
                    <TabsTrigger value="history">History ({historyVisits.length})</TabsTrigger>
                </TabsList>
                <div className="flex gap-2 items-center">
                    <span className="text-sm font-medium">Filters:</span>
                    <Select value={filterCompany} onValueChange={setFilterCompany}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="All Companies" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Companies</SelectItem>
                            {companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={filterCustomer} onValueChange={setFilterCustomer}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="All Customers" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Customers</SelectItem>
                            {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={filterAction} onValueChange={setFilterAction}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="All Actions" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Actions</SelectItem>
                            {visitActions.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="Scheduled">Scheduled</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <TabsContent value="active">
                {renderVisitTable(filteredVisits(activeVisits), "No active visits or follow-ups scheduled.")}
            </TabsContent>
            <TabsContent value="history">
                 {renderVisitTable(filteredVisits(historyVisits), "No historical visits found.")}
            </TabsContent>
        </Tabs>
    )}
    </>
  )
}
