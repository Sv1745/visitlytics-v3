"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useDropzone } from "react-dropzone"
import { useCallback, useState } from "react"
import { UploadCloud, X, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "../ui/textarea"
import type { Company } from "@/lib/types"
import { companyTypes } from "@/lib/data"
import { useDialogStore } from "@/hooks/use-dialog-store"
import { createCompany, editCompany } from "@/app/actions"
import { useToast } from "@/hooks/use-toast"

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  type: z.string({ required_error: "Please select a company type." }),
  logoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  address: z.string().min(5, "Address must be at least 5 characters."),
  phone: z.string().min(10, "Phone number seems too short."),
  city: z.string().min(2, "City is required."),
  country: z.string().min(2, "Country is required."),
  industry: z.string().min(2, "Industry is required."),
})

interface CompanyFormProps {
  company: Company | null;
}

export function CompanyForm({ company }: CompanyFormProps) {
  const { onClose } = useDialogStore();
  const { toast } = useToast();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setLogoFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.gif', '.webp'] },
    multiple: false
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: company?.name || "",
      type: company?.type || undefined,
      logoUrl: company?.logoUrl || "",
      address: company?.address || "",
      phone: company?.phone || "",
      city: company?.city || "",
      country: company?.country || "",
      industry: company?.industry || "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    
    const getLogoData = (): Promise<{ name: string; type: string; data: string } | undefined> => {
        return new Promise((resolve) => {
            if (!logoFile) {
                return resolve(undefined);
            }
            const reader = new FileReader();
            reader.readAsDataURL(logoFile);
            reader.onload = () => {
                resolve({
                    name: logoFile.name,
                    type: logoFile.type,
                    data: reader.result as string,
                });
            };
             reader.onerror = () => resolve(undefined);
        });
    };

    try {
        const logoData = await getLogoData();
        const result = company 
            ? await editCompany(company.id, values, logoData)
            : await createCompany(values, logoData);

        if (result.success) {
            toast({ title: company ? "Company updated successfully" : "Company added successfully" });
            onClose();
        } else {
            throw new Error(result.error || "An unknown error occurred.");
        }
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: error.message || "Could not save the company. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }


  const handleCancel = () => {
    onClose();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{company ? 'Edit Company' : 'Add New Company'}</DialogTitle>
        <DialogDescription>
            Fill in the details below to {company ? 'update the' : 'add a new'} company.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter company name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select company type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {companyTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormItem>
            <FormLabel>Company Logo</FormLabel>
            <Tabs defaultValue="url">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="url">URL</TabsTrigger>
                <TabsTrigger value="upload">Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="url" className="pt-2">
                 <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Enter logo URL" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </TabsContent>
              <TabsContent value="upload" className="pt-2">
                <div {...getRootProps()} className="border-2 border-dashed border-muted-foreground rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                  <input {...getInputProps()} />
                   {logoFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <p className="font-semibold">{logoFile.name}</p>
                      <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); setLogoFile(null)}}>
                        <X className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <UploadCloud className="h-8 w-8" />
                      {isDragActive ? (
                        <p>Drop the file here ...</p>
                      ) : (
                        <p>Drag 'n' drop a file here, or click to select a file</p>
                      )}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </FormItem>
          
          <div className="grid grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Technology" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Textarea placeholder="Enter company address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. San Francisco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. USA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>
           
           <DialogFooter>
                <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {company ? 'Save Changes' : 'Add Company'}
                </Button>
           </DialogFooter>
        </form>
      </Form>
    </>
  )
}
