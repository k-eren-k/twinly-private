/**
 * Robust JSON repair and sanitization for AI responses.
 * Handles truncated JSON, missing brackets, and stray text.
 */

export function sanitizeAIJSON(raw: string): any {
  if (!raw) return null;

  // 1. Remove markdown code blocks if present
  let clean = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  // 2. Try direct parse
  try {
    return JSON.parse(clean);
  } catch (e) {
    // 3. Extract the first { ... } block
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");

    if (firstBrace !== -1) {
      let potentialJson = clean;

      // If we have a closing brace, try to extract between first and last
      if (lastBrace > firstBrace) {
        potentialJson = clean.substring(firstBrace, lastBrace + 1);
      } else {
        // Truncated JSON: Starts with { but has no closing }
        potentialJson = clean.substring(firstBrace);
      }

      // 4. Attempt to repair truncated JSON
      try {
        return JSON.parse(potentialJson);
      } catch (innerError) {
        const repaired = repairTruncatedJSON(potentialJson);
        if (repaired) return repaired;
      }
    }

    // 5. Extreme Fallback: Regex extraction for "text" or "message"
    try {
      const textMatch = clean.match(/"text"\s*:\s*"((?:[^"\\]|\\.)*)/);
      if (textMatch && textMatch[1]) {
        return {
          action: "chat_response",
          data: { text: textMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"') },
        };
      }
    } catch (regErr) {}
  }

  return null;
}

/**
 * Attempts to repair common JSON truncation issues by adding missing closing characters.
 */
function repairTruncatedJSON(jsonStr: string): any {
  let repaired = jsonStr.trim();

  // Basic counter-based repair
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < repaired.length; i++) {
    const char = repaired[i];

    if (char === '"' && !escaped) {
      inString = !inString;
    }

    if (!inString) {
      if (char === "{" || char === "[") {
        stack.push(char === "{" ? "}" : "]");
      } else if (char === "}" || char === "]") {
        if (stack.length > 0 && stack[stack.length - 1] === char) {
          stack.pop();
        }
      }
    }

    escaped = char === "\\" && !escaped;
  }

  // If we are inside a string, close it
  if (inString) {
    repaired += '"';
  }

  // Close all open objects/arrays in reverse order
  while (stack.length > 0) {
    repaired += stack.pop();
  }

  try {
    return JSON.parse(repaired);
  } catch (e) {
    // If still failing, try a very aggressive approach for the 'text' field
    if (repaired.includes('"text":')) {
      try {
        const textIdx = repaired.lastIndexOf('"text":');
        const afterText = repaired.substring(textIdx + 7).trim();
        if (afterText.startsWith('"')) {
          // Find the last index that isn't part of the broken ending
          return JSON.parse(
            repaired.substring(0, textIdx + 7) + afterText + '"}}'
          );
        }
      } catch (finalErr) {}
    }
    return null;
  }
}
