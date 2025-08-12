"use client"
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import type { Requirement, Customer, Company } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, MoreHorizontal, Settings, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { RequirementForm } from '@/components/dashboard/requirement-form';
import { ManageEquipmentForm } from '@/components/dashboard/manage-equipment-form';
import { useDialogStore } from '@/hooks/use-dialog-store';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { fetchRequirements, fetchCustomers, removeRequirement, fetchCompanies } from '@/app/actions';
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
} from "@/components/ui/alert-dialog"

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { open, type, onOpen, onClose } = useDialogStore();
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const { toast } = useToast();

  const isModalOpen = open && (type === 'createRequirement' || type === 'editRequirement' || type === 'manageEquipment');

  useEffect(() => {
    async function loadData() {
        setIsLoading(true);
        const [reqResult, customerResult, companyResult] = await Promise.all([
            fetchRequirements(),
            fetchCustomers(),
            fetchCompanies()
        ]);

        if (reqResult.success && reqResult.data) {
            setRequirements(reqResult.data.sort((a,b) => new Date(b.recordedDate).getTime() - new Date(a.recordedDate).getTime()));
        } else {
            setError(reqResult.error);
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
  const getCompanyName = (customerId: string) => {
      const customer = customers.find(c => c.id === customerId);
      if (!customer) return 'N/A';
      return companies.find(c => c.id === customer.companyId)?.name || 'N/A';
  }

  const handleAddRequirement = () => {
    setSelectedRequirement(null);
    onOpen('createRequirement');
  };

  const handleManageEquipment = () => {
    onOpen('manageEquipment');
  }

  const handleEditRequirement = (requirement: Requirement) => {
    setSelectedRequirement(requirement);
    onOpen('editRequirement', { requirement });
  }

  const handleDeleteRequirement = async (id: string) => {
    const result = await removeRequirement(id);
    if (result.success) {
      toast({ title: "Requirement deleted successfully" });
      setRequirements(requirements.filter(r => r.id !== id));
    } else {
       toast({ variant: "destructive", title: "Error", description: result.error });
    }
  }


  return (
    <>
      <PageHeader title="Requirements Management">
        <div className='space-x-2'>
          <Button size="sm" variant="outline" className="gap-1" onClick={handleManageEquipment}>
            <Settings className="h-4 w-4" />
            Manage Equipment
          </Button>
          <Button size="sm" className="gap-1" onClick={handleAddRequirement}>
            <PlusCircle className="h-4 w-4" />
            Record Requirement
          </Button>
        </div>
      </PageHeader>

       <Dialog open={isModalOpen} onOpenChange={onClose}>
        <DialogContent>
          { type === 'manageEquipment' ? <ManageEquipmentForm /> : <RequirementForm requirement={selectedRequirement} />}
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
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Equipment</TableHead>
                <TableHead>Required Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Recorded Date</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requirements.length > 0 ? requirements.map(req => (
                <TableRow key={req.id}>
                  <TableCell>{getCompanyName(req.customerId)}</TableCell>
                  <TableCell className="font-medium">{getCustomerName(req.customerId)}</TableCell>
                  <TableCell>{req.equipmentType}</TableCell>
                  <TableCell>{format(new Date(req.requiredPeriod), 'PPP')}</TableCell>
                  <TableCell>{req.status}</TableCell>
                  <TableCell>{format(new Date(req.recordedDate), 'PPP')}</TableCell>
                  <TableCell className='truncate max-w-xs'>{req.notes}</TableCell>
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
                          <DropdownMenuItem onClick={() => handleEditRequirement(req)}>Edit</DropdownMenuItem>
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
                                    This action cannot be undone. This will permanently delete the requirement record.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteRequirement(req.id)}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              )) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center h-24">No requirements have been recorded yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  )
}
