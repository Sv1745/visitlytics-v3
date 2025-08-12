"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { visitActions, nextVisitActions } from "@/lib/data"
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
import type { Visit, Customer, Company } from "@/lib/types"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Calendar } from "../ui/calendar"
import { Checkbox } from "../ui/checkbox"
import { Textarea } from "../ui/textarea"
import { useDialogStore } from "@/hooks/use-dialog-store"
import { createVisit, editVisit, fetchCompanies, fetchCustomers } from "@/app/actions"
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  companyId: z.string({ required_error: "Please select a company." }),
  customerId: z.string({ required_error: "Please select a customer." }),
  action: z.string({ required_error: "Please select an action type." }),
  visitDate: z.date({ required_error: "Please select an action date." }),
  nextFollowUp: z.date().optional(),
  nextActionType: z.string().optional(),
  status: z.enum(["Scheduled", "Completed", "Cancelled"]),
  mentionedRequirement: z.boolean().default(false),
  notes: z.string().optional(),
  summary: z.string().min(5, "Summary must be at least 5 characters.")
})

interface VisitFormProps {
  visit: Visit | null;
  viewOnly?: boolean;
}

export function VisitForm({ visit, viewOnly = false }: VisitFormProps) {
  const { onClose, onOpen } = useDialogStore();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
      companyId: visit?.companyId,
      customerId: visit?.customerId,
      action: visit?.action,
      visitDate: visit ? new Date(visit.visitDate) : new Date(),
      nextFollowUp: visit?.nextFollowUp ? new Date(visit.nextFollowUp) : undefined,
      nextActionType: visit?.nextActionType,
      status: visit?.status || "Completed",
      mentionedRequirement: false,
      notes: visit?.notes || "",
      summary: visit?.summary || ""
    },
  })

  const companyId = form.watch("companyId");
  const mentionedRequirement = form.watch("mentionedRequirement");

  useEffect(() => {
    if (companyId) {
      setFilteredCustomers(customers.filter(c => c.companyId === companyId));
    } else {
      setFilteredCustomers([]);
    }
  }, [companyId, customers]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
     const submissionData = {
      ...values,
      visitDate: values.visitDate.toISOString(),
      nextFollowUp: values.nextFollowUp?.toISOString(),
    };
    try {
        let savedVisit: any;
        if (visit) {
            await editVisit(visit.id, submissionData);
            savedVisit = { ...submissionData, id: visit.id };
            toast({ title: "Visit updated successfully" });
        } else {
            const result = await createVisit(submissionData as Omit<Visit, 'id'>);
            if (result.success && result.id) {
              savedVisit = { ...submissionData, id: result.id };
              toast({ title: "Visit added successfully" });
            } else {
              throw new Error(result.error || "Failed to create visit.");
            }
        }
        
        if (values.mentionedRequirement) {
          onOpen('createRequirement', { visit: savedVisit });
        } else {
          onClose();
        }
    } catch (error) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Could not save the visit. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleCancel = () => {
    onClose();
  }

  const title = viewOnly ? 'Visit Details' : visit ? 'Edit Visit' : 'Record New Visit';

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {!viewOnly && <DialogDescription>
            Fill in the details below to {visit ? 'update the' : 'record a new'} visit.
        </DialogDescription>}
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
                        <Select onValueChange={(value) => { field.onChange(value); form.setValue('customerId', ''); }} defaultValue={field.value} disabled={viewOnly || isLoading}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder={isLoading ? "Loading..." : "Select a company"} />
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
                        <Select onValueChange={field.onChange} value={field.value} disabled={viewOnly || isLoading || !companyId}>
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
                name="action"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Action Type *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewOnly}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select an action type" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {visitActions.map((action) => (
                            <SelectItem key={action} value={action}>{action}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Summary</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder="A brief summary of the visit..."
                        className="resize-none"
                        {...field}
                        disabled={viewOnly}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
             />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="visitDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Action Date *</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                disabled={viewOnly}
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
                                disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                                }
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
                    name="nextFollowUp"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Next Action Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                disabled={viewOnly}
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
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="nextActionType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Next Action Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewOnly}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select next action" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {nextVisitActions.map((action) => (
                                <SelectItem key={action} value={action}>{action}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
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
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewOnly}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Scheduled">Scheduled</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                                <SelectItem value="Cancelled">Cancelled</SelectItem>
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            {!viewOnly && <FormField
                control={form.control}
                name="mentionedRequirement"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={viewOnly}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>
                        Customer mentioned a requirement during this visit.
                        </FormLabel>
                    </div>
                    </FormItem>
                )}
            />}
            <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder="Add any notes about this visit..."
                        className="resize-none"
                        {...field}
                        disabled={viewOnly}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
             />
           <DialogFooter>
                <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                {!viewOnly && <Button type="submit" disabled={isSubmitting || isLoading}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {visit ? 'Save Changes' : 'Record Visit'}
                    </Button>}
           </DialogFooter>
        </form>
      </Form>
    </>
  )
}
