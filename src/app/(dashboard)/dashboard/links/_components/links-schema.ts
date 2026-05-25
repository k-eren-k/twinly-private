import { z } from "zod";

export const createLinksSchema = (t: any) => z.object({
    links: z.array(z.object({
        title: z.string().min(1, t("links.validationTitle") || "Title is required"),
        url: z.string().url(t("links.validationUrl") || "Please enter a valid URL"),
        icon: z.string().optional(),
    })),
});

export type LinksFormValues = z.infer<ReturnType<typeof createLinksSchema>>;

