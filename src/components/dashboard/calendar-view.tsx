"use client"

import { useState, useEffect } from "react"
import { format, isSameDay } from "date-fns"
import { Calendar as CalendarIcon, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { fetchVisits, fetchCustomers, fetchCompanies, fetchRequirements } from "@/app/actions"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useDialogStore } from "@/hooks/use-dialog-store"
import { Dialog, DialogContent } from "../ui/dialog"
import { VisitForm } from "./visit-form"
import type { Visit, Requirement, Customer, Company } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"

export function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [visits, setVisits] = useState<Visit[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { open, type, data, onOpen, onClose } = useDialogStore();
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

  const isModalOpen = open && type === 'viewVisit';

  useEffect(() => {
    async function loadCalendarData() {
      setIsLoading(true);
      const [visitRes, reqRes, custRes, compRes] = await Promise.all([
        fetchVisits(),
        fetchRequirements(),
        fetchCustomers(),
        fetchCompanies(),
      ]);

      if (visitRes.success && visitRes.data) setVisits(visitRes.data);
      else setError(visitRes.error);

      if (reqRes.success && reqRes.data) setRequirements(reqRes.data);
      else setError(error => (error ? error + ", " : "") + reqRes.error);
      
      if (custRes.success && custRes.data) setCustomers(custRes.data);
      else setError(error => (error ? error + ", " : "") + custRes.error);

      if (compRes.success && compRes.data) setCompanies(compRes.data);
      else setError(error => (error ? error + ", " : "") + compRes.error);
      
      setIsLoading(false);
    }
    loadCalendarData();
  }, []);

  const handleViewVisit = (visit: Visit) => {
    setSelectedVisit(visit);
    onOpen('viewVisit', { visit });
  }
  
  const visitsOnSelectedDay = visits.filter((visit) =>
    date && visit.nextFollowUp ? isSameDay(new Date(visit.nextFollowUp), date) : false
  );
  const requirementsOnSelectedDay = requirements.filter((req) =>
    date ? isSameDay(new Date(req.requiredPeriod), date) : false
  );
  
  const getCustomerName = (customerId: string) => customers.find(c => c.id === customerId)?.name || 'N/A';
  const getCompanyName = (companyId: string) => companies.find(c => c.id === companyId)?.name || 'N/A';
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <>
    <Dialog open={isModalOpen} onOpenChange={onClose}>
        <DialogContent>
           <VisitForm visit={selectedVisit} viewOnly={true} />
        </DialogContent>
      </Dialog>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2">
         <Card>
            <CardContent className="p-0">
                 <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border p-0"
                    classNames={{
                        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 p-4",
                        month: "space-y-4",
                        caption_label: "text-lg font-medium",
                        table: "w-full border-collapse space-y-1",
                        head_row: "flex justify-around",
                        head_cell: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
                        row: "flex w-full mt-2 justify-around",
                        cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                        day: "h-12 w-12 p-0 font-normal aria-selected:opacity-100 rounded-full",
                        day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                        day_today: "bg-accent text-accent-foreground",
                    }}
                    components={{
                      Day: ({ date, ...props }) => {
                        const dailyVisits = visits.filter(visit => visit.nextFollowUp && isSameDay(new Date(visit.nextFollowUp), date));
                        const dailyRequirements = requirements.filter(req => isSameDay(new Date(req.requiredPeriod), date));
                        const hasEvent = dailyVisits.length > 0 || dailyRequirements.length > 0;
                        return (
                          <div className={cn("relative flex items-center justify-center h-12 w-12", props.className)}>
                            <span>{format(date, "d")}</span>
                            {hasEvent && (
                              <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-destructive"></span>
                            )}
                          </div>
                        );
                      }
                    }}
                />
            </CardContent>
         </Card>
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>
              Schedule for {date ? format(date, "PPP") : "..."}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {visitsOnSelectedDay.length > 0 && <h3 className='font-medium'>Visits</h3>}
            {visitsOnSelectedDay.length > 0 ? (
              visitsOnSelectedDay.map((visit) => (
                <div key={visit.id} onClick={() => handleViewVisit(visit)} className="p-3 rounded-lg border bg-card cursor-pointer hover:bg-muted">
                  <p className="font-semibold">{getCustomerName(visit.customerId)}</p>
                  <p className="text-sm text-muted-foreground">{getCompanyName(visit.companyId)}</p>
                  <p className="text-sm mt-1">{visit.summary}</p>
                  <Badge variant="outline" className="mt-2">{visit.action}</Badge>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No follow-ups scheduled for this day.</p>
            )}

            {requirementsOnSelectedDay.length > 0 && <h3 className='font-medium mt-4'>Requirements Due</h3>}
            {requirementsOnSelectedDay.length > 0 ? (
              requirementsOnSelectedDay.map((req) => (
                 <div key={req.id} className="p-3 rounded-lg border bg-card">
                  <p className="font-semibold">{req.equipmentType}</p>
                  <p className="text-sm text-muted-foreground">{getCustomerName(req.customerId)}</p>
                  <p className="text-sm mt-1">{req.description}</p>
                </div>
              ))
            ) : (
                requirementsOnSelectedDay.length === 0 && visitsOnSelectedDay.length > 0 ? null : <p className="text-muted-foreground">No requirements due.</p>
            )}

            {visitsOnSelectedDay.length === 0 && requirementsOnSelectedDay.length === 0 && (
                 <p className="text-muted-foreground">No events scheduled for this day.</p>
            )}

          </CardContent>
        </Card>
      </div>
    </div>
    </>
  )
}
