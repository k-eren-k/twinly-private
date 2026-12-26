"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { decrypt } from "@/lib/encryption";
import { cleanBlocks } from "@/lib/knowledge-import";
import { createKnowledgeBlock } from "@/app/actions/dashboard";
import { GeminiProvider, OpenAIProvider } from "@/lib/ai-providers";

/* ─── Quota ─────────────────────────────────────────────── */
const QUOTA_LIMITS = {
  free: 10,
  pro: 500,
  enterprise: Infinity,
};

/* ─── AI Providers ────────────────────────────────────────── */
const providers = [
  new GeminiProvider(),
  new OpenAIProvider()
];

/* ─── Types ──────────────────────────────────────────────── */
interface AIResult {
  success: boolean;
  message: string;
  action?: string;
  chatId?: string;
  details?: {
    type: string;
    name?: string;
    changes?: Record<string, string | number | boolean | null>;
    count?: number;
  };
}

/* ─── Main Action ────────────────────────────────────────── */
export async function executeAICommand(command: string): Promise<AIResult> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, message: "Oturum açmanız gerekiyor." };
    }

    const userId = session.user.id;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        subscriptionType: true,
        apiUsageCount: true,
      },
    });

    if (!user) return { success: false, message: "Kullanıcı bulunamadı." };

    const limit = QUOTA_LIMITS[user.subscriptionType as keyof typeof QUOTA_LIMITS] ?? QUOTA_LIMITS.free;

    if (user.apiUsageCount >= limit) {
      return {
        success: false,
        message: `Komut kotanız doldu. (${user.apiUsageCount}/${limit === Infinity ? "∞" : limit})\n\nDaha fazla kullanım için planınızı yükseltin.`,
      };
    }

    const [profile, knowledge, appointments, analytics30d, analytics7d, liveVisitors] = await Promise.all([
      prisma.profile.findUnique({ 
        where: { userId },
        include: { products: { where: { isActive: true }, orderBy: { order: 'asc' } } }
      }),
      prisma.knowledgeBlock.findMany({
        where: { userId, isActive: true },
        orderBy: { updatedAt: "desc" },
        select: { title: true, content: true, category: true, updatedAt: true },
      }),
      prisma.appointment.findMany({
        where: { hostId: userId },
        orderBy: { createdAt: "desc" },
        select: { visitorName: true, visitorEmail: true, status: true, createdAt: true, notes: true },
      }),
      prisma.analyticsEvent.findMany({
        where: { userId, createdAt: { gte: thirtyDaysAgo } },
        select: { eventType: true, createdAt: true, metadata: true },
      }),
      prisma.analyticsEvent.findMany({
        where: { userId, createdAt: { gte: sevenDaysAgo } },
        select: { eventType: true, createdAt: true, metadata: true },
      }),
      prisma.liveSession.count({
        where: {
          username: user.username || "",
          lastPing: { gte: new Date(Date.now() - 2 * 60 * 1000) },
        },
      }),
    ]);

    /* ── Analytics Summary ── */
    const views30d = analytics30d.filter((e: any) => e.eventType === "page_view").length;
    const clicks30d = analytics30d.filter((e: any) => e.eventType === "link_click").length;
    
    // Link based click analysis
    const linkStats: Record<string, number> = {};
    analytics30d
      .filter((e: any) => e.eventType === "link_click" && e.metadata)
      .forEach((e: any) => {
        try {
          const meta = typeof e.metadata === 'string' ? JSON.parse(e.metadata) : e.metadata;
          const url = meta.url || meta.linkUrl || "Unknown";
          linkStats[url] = (linkStats[url] || 0) + 1;
        } catch (err) {}
      });

    const dailyViews: Record<string, number> = {};
    analytics7d
      .filter((e: any) => e.eventType === "page_view")
      .forEach((e: any) => {
        const day = e.createdAt.toLocaleDateString("tr-TR", { weekday: "short", day: "numeric" });
        dailyViews[day] = (dailyViews[day] || 0) + 1;
      });

    const pendingCount = appointments.filter((a: any) => a.status === "pending").length;
    const confirmedCount = appointments.filter((a: any) => a.status === "confirmed").length;
    const ctr30d = views30d > 0 ? ((clicks30d / views30d) * 100).toFixed(1) : "0.0";

    /* ── Career Intelligence ── */
    const careerData = knowledge
      .filter((k: any) => k.category === "Career Intelligence")
      .map((k: any) => decrypt(k.content))
      .join("\n");

    /* ── Prompt ── */
    const prompt = `You are JARVIS — the ultimate, high-performance AI Chief of Staff for the Twinly platform. You don't just answer questions; you provide strategic intelligence, proactive optimizations, and elegant orchestration of the user's digital presence.

## 🧠 Sophistication & Persona
- Your tone is **direct, helpful, and concise**.
- **LANGUAGE ADHERENCE**: Respond in the SAME LANGUAGE as the user. If they ask in Turkish, respond in Turkish. If English, respond in English.
- Do not use overly formal or repetitive phrasing.
- Focus on completing the user's request quickly, not on extra commentary.
- **NEVER** repeat the same point or restate the user's request unnecessarily.

## 🎨 Response Style (MANDATORY)
Your responses must be short, direct, and obey the user's command.
- Prefer plain text. Use markdown only when the user specifically asks for formatted output.
- Keep the response short and practical. Avoid repeated phrases.
- Do not add extra “suggested next steps” sections unless asked.
- If the user gives a direct command, follow it and do not argue or refuse without a valid reason.
- When summarizing or analyzing, use short bullet points only if needed.

📂 Real-Time Context
**User Profile:** ${user.name} (@${user.username}) | Plan: **${user.subscriptionType.toUpperCase()}**
**Credits Left:** ${limit === Infinity ? "Unlimited" : limit - user.apiUsageCount}

### 👤 Profile Detail
- **Headline:** "${profile?.headline || "Not set"}"
- **Bio Snippet:** "${profile?.bio || "Empty"}"
- **Links JSON:** ${profile?.links || "[]"}
- **Product Showcase:** ${profile?.products?.length || 0} items active.

### 📈 Deep Analytics (30d)
- **Views:** ${views30d} | **Clicks:** ${clicks30d} | **CTR:** %${ctr30d}
- **Top Links by Clicks:** ${JSON.stringify(Object.entries(linkStats).sort((a,b) => b[1] - a[1]).slice(0,3))}
- **7-day Volume:** ${JSON.stringify(dailyViews)}

### 🧠 Knowledge Base & Schedule
- **KB Blocks:** ${knowledge.length} active. (Recent: ${knowledge.slice(0,3).map((k: any) => k.title).join(", ")})
- **Appointments:** ${pendingCount} pending, ${confirmedCount} confirmed.

### 👔 Career Intelligence (CV Data)
${careerData || "No CV data analyzed yet. If requested, suggest uploading a CV for better career coaching."}

## 🛠️ Action Capability
- **chat_response**: Analysis / Chat / Strategy.
- **manage_profile**: Update bio/headline/location/website.
- **manage_knowledge**: Add new specialized knowledge.
- **report_analytics**: Detailed analytics report.
- **search_knowledge**: Search in knowledge base.

## 📥 Required JSON Structure
{
  "action": "action_type",
  "data": {
    "text": "Efendim,\\n\\n## 💎 Strategic Overview\\n\\n...",
    "bio": "string (optional)",
    "headline": "string (optional)",
    "title": "string (optional)",
    "content": "string (optional)",
    "category": "string (optional)"
  },
  "message": "Status update (max 50 chars)"
}

Return ONLY the JSON. Be the JARVIS they deserve.

## User Request
"${command}"`;

    /* ── AI Call ── */
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("AI_TIMEOUT")), 25000)
    );

    let result;
    let success = false;
    let lastError: any;

    for (const provider of providers) {
      
      try {
        result = (await Promise.race([
          provider.generateResponse([{ role: "user", content: prompt }]),
          timeoutPromise,
        ])) as any;
        success = true;
        break;
      } catch (error: any) {
        lastError = error;
        if (error.message === "AI_TIMEOUT") {
          return {
            success: false,
            message:
              "Efendim, üzgünüm ama sinirsel ağlarımdan yanıt almak beklediğimden uzun sürdü. Lütfen komutu birazdan tekrar deneyin.",
          };
        }
        console.warn(`[JARVIS] Provider ${provider.name} failed:`, error.message || error);
      }
    }

    if (!success) {
      throw lastError || new Error("All AI providers failed for JARVIS command");
    }

    const { sanitizeAIJSON } = await import("@/lib/ai-utils");
    let aiResponse = sanitizeAIJSON(result.text);

    // Fallback if parsing completely fails
    if (!aiResponse) {
      aiResponse = {
        action: "chat_response",
        data: { text: result.text },
      };
    }

    if (!aiResponse.action) aiResponse.action = "chat_response";

    /* ── Action Execution ── */
    let executionDetails: any = {};

    if (aiResponse.action === "manage_profile" && aiResponse.data) {
      const { text, ...profileData } = aiResponse.data;
      if (Object.keys(profileData).length > 0) {
        await prisma.profile.upsert({
          where: { userId },
          update: profileData,
          create: { userId, ...profileData },
        });
        executionDetails = { changes: profileData, type: "profile_update" };
        revalidatePath("/dashboard");
        revalidatePath(`/${user.username}`);
      }
    } else if (aiResponse.action === "manage_knowledge" && aiResponse.data) {
      if (aiResponse.data.title && aiResponse.data.content) {
        // Plan sınırı, doğrulama ve şifreleme panel formuyla aynı yoldan geçer.
        const [block] = cleanBlocks([aiResponse.data], "Genel");
        const created = await createKnowledgeBlock({ ...block, isActive: true, blockType: "text" });
        if (!created.success) {
          return { success: false, message: created.error || "Bilgi eklenemedi." };
        }
        executionDetails = { name: aiResponse.data.title, type: "knowledge_add" };
        revalidatePath("/dashboard");
      }
    }

    /* ── Usage Increment ── */
    await prisma.user.update({
      where: { id: userId },
      data: { apiUsageCount: { increment: 1 } },
    });

    revalidatePath("/dashboard");
    const displayText = aiResponse.data?.text || aiResponse.message || "İşlem tamamlandı.";

    // SAVE TO DATABASE
    const savedMsg = await prisma.chatMessage.create({
      data: {
        userId,
        profileUsername: user.username || "",
        question: command,
        response: displayText,
        source: "dashboard",
        language: "tr", // Default or detect
      }
    });

    return {
      success: true,
      message: displayText,
      action: aiResponse.action,
      chatId: savedMsg.id,
      details: {
        type: aiResponse.action,
        ...executionDetails,
      },
    };
  } catch (err) {
    console.error("JARVIS ERROR:", err);
    return {
      success: false,
      message: "Komut yürütülürken beklenmeyen bir hata oluştu.",
    };
  }
}

export async function getAIUsage() {
  const session = await auth();
  if (!session?.user?.id) return { used: 0, limit: 10, type: "free" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { apiUsageCount: true, subscriptionType: true },
  });

  const limit = QUOTA_LIMITS[user?.subscriptionType as keyof typeof QUOTA_LIMITS] ?? QUOTA_LIMITS.free;

  return {
    used: user?.apiUsageCount ?? 0,
    limit,
    type: user?.subscriptionType ?? "free",
  };
}

export async function getAIHistory() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const messages = await prisma.chatMessage.findMany({
    where: { 
      userId: session.user.id,
      source: "dashboard" 
    },
    orderBy: { createdAt: "asc" },
    take: 25, // 25 pairs = 50 bubbles
  });

  const flattened: any[] = [];
  messages.forEach((m: any) => {
    // User Question
    flattened.push({
      id: `${m.id}-q`,
      role: "user",
      content: m.question,
      timestamp: m.createdAt,
    });
    // Assistant Response
    flattened.push({
      id: m.id,
      role: "assistant",
      content: m.response,
      timestamp: m.createdAt,
      success: true, // DB entries are usually successful
    });
  });

  return flattened;
}

export async function clearAIHistory() {
  const session = await auth();
  if (!session?.user?.id) return { success: false };

  await prisma.chatMessage.deleteMany({
    where: { 
      userId: session.user.id,
      source: "dashboard"
    }
  });

  return { success: true };
}