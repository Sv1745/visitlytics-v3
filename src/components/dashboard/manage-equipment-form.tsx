"use client"
import { useState } from "react";
import { Button } from "../ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, X } from "lucide-react";
import { equipmentTypes as initialEquipmentTypes } from "@/lib/data";
import { useDialogStore } from "@/hooks/use-dialog-store";

export function ManageEquipmentForm() {
    const [equipmentTypes, setEquipmentTypes] = useState(initialEquipmentTypes);
    const [newEquipment, setNewEquipment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const { onClose } = useDialogStore();

    const handleAddEquipment = () => {
        if (newEquipment.trim() === "") {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Equipment name cannot be empty."
            });
            return;
        }
        // Here you would typically call a server action to save the new equipment type
        // For now, we just update the local state
        setEquipmentTypes(prev => [...prev, newEquipment]);
        setNewEquipment("");
        toast({ title: "Equipment type added successfully" });
    }

    const handleRemoveEquipment = (equipmentToRemove: string) => {
        // Here you would typically call a server action to remove the equipment type
        setEquipmentTypes(prev => prev.filter(e => e !== equipmentToRemove));
        toast({ title: "Equipment type removed" });
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle>Manage Equipment Types</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="new-equipment">Add Equipment Type</Label>
                    <div className="flex gap-2">
                        <Input 
                            id="new-equipment" 
                            placeholder="Enter equipment name"
                            value={newEquipment}
                            onChange={(e) => setNewEquipment(e.target.value)}
                        />
                        <Button onClick={handleAddEquipment}>Add Equipment</Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Existing Equipment Types</Label>
                    <div className="border rounded-lg p-2 space-y-2 max-h-60 overflow-y-auto">
                        {equipmentTypes.map(type => (
                            <div key={type} className="flex justify-between items-center bg-muted p-2 rounded-md">
                                <span>{type}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveEquipment(type)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button onClick={onClose}>Close</Button>
            </DialogFooter>
        </>
    )
}
