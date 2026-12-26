/** Metin katmanı olmayan (taranmış) ya da bozuk PDF'te hata verir; bozuk karakterler AI'a gönderilmez. */
export async function parsePdfText(buffer: Buffer): Promise<string> {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    let text: string;
    try {
        text = (await parser.getText({ pageJoiner: "" })).text;
    } catch (error) {
        console.warn("[PDF Parser] okunamadı:", (error as Error).message);
        throw new Error("PDF okunamadı. Dosya bozuk veya şifreli olabilir.");
    } finally {
        await parser.destroy();
    }
    if (!text.trim()) throw new Error("Bu PDF'te metin yok (taranmış belge olabilir).");
    return text;
}

/**
 * Unified document text extractor
 * Handles PDF, DOCX, and TXT/MD files based on extension
 */
export async function parseDocumentText(buffer: Buffer, fileName: string): Promise<string> {
    const ext = fileName.toLowerCase().split('.').pop();
    
    try {
        if (ext === 'pdf') {
            return await parsePdfText(buffer);
        } 
        
        if (ext === 'docx') {
            let mammoth: any = null;
            try {
                mammoth = require("mammoth");
            } catch (e) {
                console.warn("[Doc Parser] Could not require mammoth:", e);
                throw new Error("mammoth package not installed. Run: npm install mammoth");
            }
            
            console.log("[Doc Parser] Extracting text from DOCX...");
            const result = await mammoth.extractRawText({ buffer });
            return result.value || "";
        }
        
        // Default to text/markdown decoding for txt, md, json, js, ts, etc.
        // Strip out non-printable binary garbage just in case it's an unsupported binary file
        const text = buffer.toString("utf-8");
        return text.replace(/\0/g, "").trim();
        
    } catch (error) {
        console.error(`[Doc Parser] Failed to parse ${fileName}:`, error);
        throw error;
    }
}
