"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { encrypt } from "@/lib/encryption";
import { GeminiProvider } from "@/lib/ai-providers";
import { revalidatePath } from "next/cache";
import { parsePdfText } from "@/lib/document-text";

const aiProvider = new GeminiProvider();

interface ExtractedCVData {
  headline?: string;
  summary?: string;
  skills?: string[];
  workExperience?: {
    company: string;
    role: string;
    startYear: string;
    endYear?: string;
    description?: string;
  }[];
  education?: {
    school: string;
    degree: string;
    field: string;
    startYear: string;
    endYear?: string;
  }[];
}

/**
 * Parses a CV (PDF only for now) and extracts structured data using AI
 */
export async function processCV(fileBuffer: Buffer) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Not authenticated" };
    }

    // 1. Extract raw text from PDF using unified parser helper
    const rawText = await parsePdfText(fileBuffer);

    if (!rawText || rawText.length < 50) {
      return { success: false, error: "CV içeriği okunamadı veya çok kısa." };
    }

    // 2. AI Extraction Prompt
    const prompt = `
You are an expert HR Data Scientist. Your task is to extract highly structured career information from the following CV text.

## Extraction Rules:
- **Headline**: A punchy professional headline (e.g. "Senior Full-Stack Developer & Cloud Architect")
- **Summary**: A concise 2-3 sentence professional summary.
- **Skills**: A list of technical and soft skills.
- **Work Experience**: List of jobs with company, role, dates, and a brief description.
- **Education**: List of schools, degrees, fields, and dates.

## Important:
- Return ONLY valid JSON.
- If data is missing, leave the field null or an empty array.
- Use the language of the CV for the content.

## CV Text:
${rawText.slice(0, 5000)} // Truncate if too long for safety

## Required JSON Schema:
{
  "headline": "string",
  "summary": "string",
  "skills": ["string"],
  "workExperience": [
    { "company": "string", "role": "string", "startYear": "string", "endYear": "string", "description": "string" }
  ],
  "education": [
    { "school": "string", "degree": "string", "field": "string", "startYear": "string", "endYear": "string" }
  ]
}
`;

    const aiResult = await aiProvider.generateResponse([{ role: "user", content: prompt }]);
    let cleanJson = aiResult.text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    const extractedData: ExtractedCVData = JSON.parse(cleanJson);

    // 3. Store as an "unapplied" knowledge block or temporary state?
    // For now, we'll create a special "CV_DATA" knowledge block that JARVIS can use
    await prisma.knowledgeBlock.upsert({
      where: { 
        id: `cv_analysis_${session.user.id}` // Use a deterministic ID for CV analysis per user
      },
      create: {
        id: `cv_analysis_${session.user.id}`,
        userId: session.user.id,
        title: "Gelişmiş Kariyer Analizi (CV)",
        content: encrypt(JSON.stringify(extractedData)),
        category: "Career Intelligence",
        isActive: true,
        blockType: "json",
        source: "cv_processor"
      },
      update: {
        content: encrypt(JSON.stringify(extractedData)),
        updatedAt: new Date()
      }
    });

    revalidatePath("/dashboard");

    return {
      success: true,
      data: extractedData,
      message: "CV başarıyla analiz edildi ve JARVIS'e aktarıldı."
    };

  } catch (error) {
    console.error("[PROCESS_CV_ERROR]", error);
    return { success: false, error: "CV işlenirken bir hata oluştu." };
  }
}
