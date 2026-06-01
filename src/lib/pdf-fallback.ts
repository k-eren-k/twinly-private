import zlib from "zlib";

/**
 * Robust pure JavaScript fallback to extract text from a PDF Buffer
 * when native or worker-based libraries (like pdf-parse) fail to load or execute.
 */
export function extractTextFromPdfFallback(buffer: Buffer): string {
    const pdfText = buffer.toString("binary");
    
    // Find all stream objects in the PDF (relaxed regex to capture all binary streams)
    const streamRegex = /stream([\s\S]*?)endstream/g;
    let match;
    let extractedText = "";

    while ((match = streamRegex.exec(pdfText)) !== null) {
        const streamData = match[1];
        const streamStartIdx = match.index;
        
        // Look back a bit to see if this stream is FlateDecoded
        const objHeader = pdfText.substring(Math.max(0, streamStartIdx - 500), streamStartIdx);
        const isFlateDecoded = objHeader.includes("/FlateDecode") || objHeader.includes("/Filter");

        try {
            let streamBuffer = Buffer.from(streamData, "binary");
            
            // Clean leading \r (13) and \n (10) bytes that precede compressed Flate data
            let startOffset = 0;
            while (startOffset < streamBuffer.length && (streamBuffer[startOffset] === 10 || streamBuffer[startOffset] === 13)) {
                startOffset++;
            }
            
            // Clean trailing \r (13) and \n (10) bytes
            let endOffset = streamBuffer.length;
            while (endOffset > startOffset && (streamBuffer[endOffset - 1] === 10 || streamBuffer[endOffset - 1] === 13)) {
                endOffset--;
            }
            
            const cleanStreamBuffer = streamBuffer.subarray(startOffset, endOffset);
            let decompressed: Buffer;

            if (isFlateDecoded) {
                decompressed = zlib.inflateSync(cleanStreamBuffer);
            } else {
                decompressed = cleanStreamBuffer;
            }

            const textContent = decompressed.toString("utf-8");
            
            // 1. Extract content from parentheses: (Hello World) Tj or [ (Hello) 10 (World) ] TJ
            const parenMatches = textContent.match(/\(([^)]*)\)/g);
            if (parenMatches) {
                for (const m of parenMatches) {
                    let text = m.slice(1, -1);
                    
                    // Clean PDF octal escape sequences (e.g. \357\255)
                    text = text.replace(/\\([0-7]{3})/g, (_, octal) => {
                        return String.fromCharCode(parseInt(octal, 8));
                    });

                    // Remove basic escapes
                    text = text.replace(/\\(.)/g, "$1");

                    if (text.trim().length > 0) {
                        extractedText += text + " ";
                    }
                }
            }

            // 2. Extract content from hex-encoded strings: <00480065006c006c006f> (Common in Word-exported PDFs)
            const hexMatches = textContent.match(/<([0-9a-fA-F]+)>/g);
            if (hexMatches) {
                for (const h of hexMatches) {
                    const hexStr = h.slice(1, -1);
                    try {
                        let text = "";
                        if (hexStr.length % 4 === 0) {
                            // UTF-16BE encoding (2 bytes per character)
                            for (let i = 0; i < hexStr.length; i += 4) {
                                const code = parseInt(hexStr.substring(i, i + 4), 16);
                                if (code >= 32 && code < 65535) {
                                    text += String.fromCharCode(code);
                                }
                            }
                        } else if (hexStr.length % 2 === 0) {
                            // Standard ASCII hex encoding
                            const bytes = Buffer.from(hexStr, "hex");
                            text = bytes.toString("utf-8");
                        }
                        if (text.trim().length > 0) {
                            extractedText += text + " ";
                        }
                    } catch (hexError) {
                        // Ignore hex decode failures
                    }
                }
            }
        } catch (e) {
            // Silently ignore stream inflation/decoding failures for non-text streams (e.g. images)
        }
    }

    // Clean up multiple spaces, line breaks, and non-printable control characters
    let cleanedText = extractedText
        .replace(/\s+/g, " ")
        .replace(/[^\x20-\x7E\s\u00C0-\u024F\u0400-\u04FF\u011E\u011F\u0130\u0131\u015E\u015F]/g, "") // Keep standard, European, Cyrillic, Turkish letters and spaces
        .trim();

    return cleanedText;
}

/**
 * Unified, multi-version compatible PDF text parser.
 * It automatically handles both modern object-based (Mehmet Kozan's pdf-parse)
 * and legacy function-based (original pdf-parse) APIs, and falls back to
 * our custom robust stream decoder if needed.
 */
export async function parsePdfText(buffer: Buffer): Promise<string> {
    let content = "";
    
    // 1. Try to dynamically require pdf-parse
    let pdfModule: any = null;
    try {
        pdfModule = require("pdf-parse");
    } catch (e) {
        console.warn("Could not require pdf-parse on server:", e);
    }
    
    // 2. Try modern pdf-parse class API (Mehmet Kozan's version)
    if (pdfModule && typeof pdfModule.PDFParse === "function") {
        try {
            console.log("[PDF Parser] Detected modern PDFParse API. Parsing...");
            const uint8Array = new Uint8Array(buffer);
            const parser = new pdfModule.PDFParse(uint8Array);
            await parser.load();
            const result = await parser.getText();
            if (result && typeof result.text === "string") {
                content = result.text;
            }
        } catch (modernError) {
            console.warn("[PDF Parser] Modern PDFParse API failed, trying fallback...", modernError);
        }
    }
    
    // 3. Try legacy pdf-parse function API (Standard version)
    if (!content && pdfModule) {
        // In some bundlers, require returns the function, or standard export is default
        const pdfParser = typeof pdfModule === "function" ? pdfModule : (pdfModule.default || null);
        if (typeof pdfParser === "function") {
            try {
                console.log("[PDF Parser] Detected legacy pdf-parse function API. Parsing...");
                const result = await pdfParser(buffer);
                if (result && typeof result.text === "string") {
                    content = result.text;
                }
            } catch (legacyError) {
                console.warn("[PDF Parser] Legacy pdf-parse function API failed, trying fallback...", legacyError);
            }
        }
    }
    
    // 4. Try pure-JS stream decoder fallback
    if (!content || content.trim().length === 0) {
        try {
            console.log("[PDF Parser] Falling back to robust pure-JS stream decoder...");
            content = extractTextFromPdfFallback(buffer);
        } catch (fallbackError) {
            console.error("[PDF Parser] Pure-JS fallback failed:", fallbackError);
        }
    }
    
    // 5. Last resort: binary character stripping
    if (!content || content.trim().length === 0) {
        console.log("[PDF Parser] All parsers failed. Performing last-resort binary character stripping...");
        content = buffer.toString("utf-8").replace(/[^\x20-\x7E\n\r\t\u00C0-\u024F\u0400-\u04FF]/g, " ");
    }
    
    return content;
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
