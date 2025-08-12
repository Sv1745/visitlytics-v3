"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { requirementStatuses, equipmentTypes } from "@/lib/data"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { CalendarIcon, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog"
import type { Requirement, Customer, Company, Visit } from "@/lib/types"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Calendar } from "../ui/calendar"
import { Textarea } from "../ui/textarea"
import { useDialogStore } from "@/hooks/use-dialog-store"
import { createRequirement, editRequirement, fetchCompanies, fetchCustomers } from "@/app/actions"
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  companyId: z.string({ required_error: "Please select a company." }),
  customerId: z.string({ required_error: "Please select a customer." }),
  equipmentType: z.string({ required_error: "Please select an equipment type." }),
  requiredPeriod: z.date({ required_error: "Please select a required date." }),
  status: z.enum(["Pending", "Ordered", "Delivered", "Cancelled"]),
  notes: z.string().optional(),
  description: z.string().min(5, "Description must be at least 5 characters."),
  visitId: z.string().optional(),
});

interface RequirementFormProps {
  requirement: Requirement | null;
}

export function RequirementForm({ requirement }: RequirementFormProps) {
  const { onClose, data } = useDialogStore();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const visit = (data?.visit as Visit) || null;
  const passedCompanyId = visit?.companyId;
  const passedCustomerId = visit?.customerId;

  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      const [companyResult, customerResult] = await Promise.all([
        fetchCompanies(),
        fetchCustomers(),
      ]);

      if (companyResult.success && companyResult.data) {
        setCompanies(companyResult.data);
      } else {
        toast({ variant: "destructive", title: "Error", description: "Could not load companies." });
      }

      if (customerResult.success && customerResult.data) {
        setCustomers(customerResult.data);
      } else {
        toast({ variant: "destructive", title: "Error", description: "Could not load customers." });
      }
      setIsLoading(false);
    }
    loadInitialData();
  }, [toast]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyId: requirement?.companyId || passedCompanyId || undefined,
      customerId: requirement?.customerId || passedCustomerId || undefined,
      equipmentType: requirement?.equipmentType,
      requiredPeriod: requirement ? new Date(requirement.requiredPeriod) : new Date(),
      status: requirement?.status || "Pending",
      notes: requirement?.notes || "",
      description: requirement?.description || "",
      visitId: requirement?.visitId || visit?.id || ""
    },
  });

  const companyId = form.watch("companyId");

  useEffect(() => {
    if (companyId) {
      setFilteredCustomers(customers.filter(c => c.companyId === companyId));
    } else {
      setFilteredCustomers([]);
    }
    // If a company is pre-selected (from a visit), pre-fill customers for that company
    if (passedCompanyId && customers.length > 0) {
      setFilteredCustomers(customers.filter(c => c.companyId === passedCompanyId));
    }
  }, [companyId, customers, passedCompanyId]);

  useEffect(() => {
    if (passedCompanyId) {
      form.setValue('companyId', passedCompanyId);
    }
    if (passedCustomerId) {
      form.setValue('customerId', passedCustomerId);
    }
  }, [passedCompanyId, passedCustomerId, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const submissionData = {
      ...values,
      requiredPeriod: values.requiredPeriod.toISOString(),
      recordedDate: new Date().toISOString(),
      visitId: requirement?.visitId || visit?.id,
    };
    
    if (!submissionData.visitId) {
        toast({ variant: "destructive", title: "Error", description: "Requirement must be associated with a visit." });
        setIsSubmitting(false);
        return;
    }

    try {
        if (requirement) {
            await editRequirement(requirement.id, submissionData);
            toast({ title: "Requirement updated successfully" });
        } else {
            await createRequirement(submissionData as Omit<Requirement, 'id'>);
            toast({ title: "Requirement added successfully" });
        }
        onClose();
    } catch (error) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Could not save the requirement. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const handleCancel = () => {
    onClose();
  }

  const title = requirement ? 'Edit Requirement' : 'Record New Requirement';

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
            Fill in the details below to {requirement ? 'update the' : 'record a new'} requirement.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="companyId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Company *</FormLabel>
                        <Select onValueChange={(value) => { field.onChange(value); form.setValue('customerId', ''); }} value={field.value} disabled={isLoading || !!passedCompanyId}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a company" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {companies.map((company) => (
                            <SelectItem key={company.id} value={company.id}>{company.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="customerId"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Customer *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={isLoading || !companyId || !!passedCustomerId}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder={!companyId ? "Select company first" : "Select a customer"} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           {filteredCustomers.map((customer) => (
                                <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
             <FormField
                control={form.control}
                name="equipmentType"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Equipment *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select an equipment" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {equipmentTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder="Describe the requirement..."
                        className="resize-none"
                        {...field}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
             />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="requiredPeriod"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Required Period *</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {requirementStatuses.map((status) => (
                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder="Add any notes about this requirement..."
                        className="resize-none"
                        {...field}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
             />
           <DialogFooter>
                <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting || isLoading}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {requirement ? 'Save Changes' : 'Record Requirement'}
                </Button>
           </DialogFooter>
        </form>
      </Form>
    </>
  )
}
