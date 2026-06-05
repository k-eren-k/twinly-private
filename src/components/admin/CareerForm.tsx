"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { createCareer, updateCareer } from "@/app/actions/careers";
import { toast } from "sonner";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const careerSchema = z.object({
    title: z.string().min(1, "Title is required"),
    department: z.string().min(1, "Department is required"),
    location: z.string().min(1, "Location is required"),
    type: z.string().min(1, "Type is required"),
    description: z.string().min(1, "Description is required"),
    requirements: z.string().optional(),
    isOpen: z.enum(["true", "false"]),
});

type CareerFormValues = z.infer<typeof careerSchema>;

interface CareerFormProps {
    initialData?: {
        id: string;
        title: string;
        department: string;
        location: string;
        type: string;
        description: string;
        requirements: string | null;
        isOpen: boolean;
    };
}

export function CareerForm({ initialData }: CareerFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const form = useForm<CareerFormValues>({
        resolver: zodResolver(careerSchema),
        defaultValues: {
            title: initialData?.title || "",
            department: initialData?.department || "",
            location: initialData?.location || "",
            type: initialData?.type || "Full-time",
            description: initialData?.description || "",
            requirements: initialData?.requirements || "",
            isOpen: initialData?.isOpen ? "true" : "false",
        },
    });

    async function onSubmit(data: CareerFormValues) {
        setLoading(true);
        try {
            const formattedData = {
                ...data,
                requirements: data.requirements || null,
                isOpen: data.isOpen === "true",
            };

            if (initialData) {
                const result = await updateCareer(initialData.id, formattedData);
                if (result.success) {
                    toast.success("Career updated successfully");
                    router.push("/admin/careers");
                    router.refresh();
                } else {
                    toast.error(result.error || "Failed to update career");
                }
            } else {
                const result = await createCareer(formattedData);
                if (result.success) {
                    toast.success("Career created successfully");
                    router.push("/admin/careers");
                    router.refresh();
                } else {
                    toast.error(result.error || "Failed to create career");
                }
            }
        } catch (error) {
            toast.error("Something went wrong");
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/careers">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <h1 className="text-2xl font-bold tracking-tight">
                    {initialData ? "Edit Career" : "New Career"}
                </h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Job Details</CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Job Title</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Senior Frontend Engineer" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="department"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Department</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Engineering" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Location</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Remote / New York" {...field} />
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
                                            <FormLabel>Employment Type</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Full-time">Full-time</SelectItem>
                                                    <SelectItem value="Part-time">Part-time</SelectItem>
                                                    <SelectItem value="Contract">Contract</SelectItem>
                                                    <SelectItem value="Internship">Internship</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Job description..."
                                                className="min-h-[120px]"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="requirements"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Requirements (Optional)</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Key requirements..."
                                                className="min-h-[100px]"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="isOpen"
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
                                                <SelectItem value="true">Open</SelectItem>
                                                <SelectItem value="false">Closed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-4">
                                <Link href="/admin/careers" className="w-full sm:w-auto">
                                    <Button type="button" variant="outline" className="w-full sm:w-auto">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                                    {loading ? "Saving..." : initialData ? "Update Career" : "Create Career"}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}

