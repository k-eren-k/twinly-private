import { GoogleGenerativeAI } from "@google/generative-ai";

async function test() {
    const apiKey = process.env.GOOGLE_API_KEY || "";
    const genAI = new GoogleGenerativeAI(apiKey);
    
    console.log("Testing gemini-2.5-flash...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent("Hello");
        console.log("Success:", result.response.text());
    } catch (e: any) {
        console.error("Failed with gemini-2.5-flash:", e.message);
    }

    console.log("\nTesting gemini-1.5-flash...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello");
        console.log("Success:", result.response.text());
    } catch (e: any) {
        console.error("Failed with gemini-1.5-flash:", e.message);
    }
}

test();
