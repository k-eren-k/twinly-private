import { z } from "zod";

export const createProfileSchema = (t: any) => z.object({
    name: z.string().min(2, t("profile.validationName") || "Name must be at least 2 characters"),
    headline: z.string().max(150).optional(),
    bio: z.string().max(2000).optional(),
    avatarUrl: z.string().optional().or(z.literal("")),
    skills: z.string().optional(),
    isPublic: z.boolean(),
    theme: z.string().optional(),
    designTemplate: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
    contactEmail: z.string().email(t("profile.validationEmail") || "Invalid email").optional().or(z.literal("")),
    phone: z.string().max(20).optional(),
    location: z.string().max(100).optional(),
    website: z.string().max(200).optional().or(z.literal("")),
    birthDate: z.string().optional(),
    languages: z.string().optional(),
    education: z.array(z.object({
        school: z.string().min(1, t("profile.validationSchool") || "School name required"),
        degree: z.string().min(1, t("profile.validationDegree") || "Degree required"),
        field: z.string().optional(),
        startYear: z.string().optional(),
        endYear: z.string().optional(),
    })).optional(),
    workHistory: z.array(z.object({
        company: z.string().min(1, t("profile.validationCompany") || "Company name required"),
        role: z.string().min(1, t("profile.validationRole") || "Role required"),
        startYear: z.string().optional(),
        endYear: z.string().optional(),
        description: z.string().optional(),
    })).optional(),
});

export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;
