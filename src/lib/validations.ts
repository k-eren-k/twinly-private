import { z } from "zod";

export const loginSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
    twoFactorCode: z.string().optional(),
    rememberMe: z.boolean().optional(),
});

export const signupSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username must be at most 30 characters")
        .regex(
            /^[a-zA-Z0-9_-]+$/,
            "Username can only contain letters, numbers, underscores, and hyphens"
        ),
    password: z
        .string()
        .min(10, "Password must be at least 10 characters")
        .regex(/[A-Z]/, "Must contain at least one uppercase letter")
        .regex(/[a-z]/, "Must contain at least one lowercase letter")
        .regex(/[0-9]/, "Must contain at least one number")
        .regex(/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~]/, "Must contain at least one special character")
        .refine((password) => {
            const commonPasswords = [
                "password123", "qwerty1234", "letmein123", "welcome123",
                "admin12345", "123456789a", "password1!", "iloveyou12"
            ];
            return !commonPasswords.some(common =>
                password.toLowerCase().includes(common.toLowerCase())
            );
        }, "Password is too common, please choose a stronger one"),
    confirmPassword: z.string(),
    gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

export const profileSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    headline: z.string().max(150, "Headline must be under 150 characters").optional(),
    bio: z.string().max(2000, "Bio must be under 2000 characters").optional(),
    avatarUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export const knowledgeBlockSchema = z.object({
    title: z.string().min(1, "Title is required").max(100, "Title must be under 100 characters"),
    content: z.string().min(1, "Content is required").max(5000, "Content must be under 5000 characters"),
    category: z.string().max(50, "Category must be under 50 characters").optional(),
    priority: z.number().min(0).max(100).default(0),
    isActive: z.boolean().default(true),
    blockType: z.enum(["text", "code", "bookmark", "image", "chart", "json"]).default("text"),
    metadata: z.string().max(1000, "Metadata must be under 1000 characters").optional(),
});

export const linkSchema = z.object({
    title: z.string().min(1, "Title is required"),
    url: z.string().url("Please enter a valid URL"),
    icon: z.string().optional(),
});

export const appointmentSchema = z.object({
    visitorName: z.string().min(2, "Name must be at least 2 characters"),
    visitorEmail: z.string().email("Please enter a valid email address"),
    purpose: z.string().max(500, "Purpose must be under 500 characters").optional(),
    scheduledAt: z.string().datetime("Please select a valid date and time"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type KnowledgeBlockInput = z.infer<typeof knowledgeBlockSchema>;
export type LinkInput = z.infer<typeof linkSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;

