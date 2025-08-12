"use client";
import { useState } from 'react';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getAiSuggestions } from '@/app/actions';
import { type Visit, type Customer, type Company } from '@/lib/types';
import type { SuggestNextActionsOutput } from '@/ai/flows/suggest-next-actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface SuggestActionsButtonProps {
  visit: Visit;
  allVisits: Visit[];
  customers: Customer[];
  companies: Company[];
}

export function SuggestActionsButton({ visit, allVisits, customers, companies }: SuggestActionsButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<SuggestNextActionsOutput | null>(null);
  const { toast } = useToast();

  const handleSuggest = async () => {
    setIsOpen(true);
    setIsLoading(true);
    setSuggestion(null);

    const customer = customers.find(c => c.id === visit.customerId) as Customer;
    const company = companies.find(c => c.id === visit.companyId) as Company;
    const customerVisits = allVisits.filter(v => v.customerId === visit.customerId);

    if (!customer || !company) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not find customer or company for this visit.',
        });
        setIsLoading(false);
        setIsOpen(false);
        return;
    }

    const input = {
      visitHistory: customerVisits.map(v => `${v.visitDate}: ${v.summary}`).join('\n'),
      customerData: `Name: ${customer.name}, Email: ${customer.email}`,
      currentRequirements: visit.summary,
      companyData: `Name: ${company.name}, Industry: ${company.industry}`,
    };

    const result = await getAiSuggestions(input);
    setIsLoading(false);
    if (result.success && result.data) {
      setSuggestion(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Could not fetch AI suggestions.',
      });
      setIsOpen(false);
    }
  };

  return (
    <>
      <DropdownMenuItem onSelect={(e) => { e.preventDefault(); handleSuggest(); }}>
        <BrainCircuit className="mr-2 h-4 w-4" />
        <span>Suggest Actions</span>
      </DropdownMenuItem>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>AI Suggested Next Actions</DialogTitle>
            <DialogDescription>
              Based on the visit history and customer data, here are some suggested actions.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {isLoading && (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {suggestion && (
              <div className="space-y-4">
                 <ul className="space-y-2 list-disc pl-5">
                  {suggestion.suggestedActions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ul>
                <Alert>
                    <AlertTitle>Reasoning</AlertTitle>
                    <AlertDescription>
                        {suggestion.reasoning}
                    </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
