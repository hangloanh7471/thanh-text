import { GoogleGenAI } from "@google/genai";
import React from 'react';

const CHUNK_SIZE = 1000; // Characters per chunk
const REQUEST_DELAY = 5000; // 5 seconds delay to be safe with free tier limits. 60s is too long for a good UX.

/**
 * Calls the Gemini API with a specific chunk of text and an API key.
 * @param chunk The text chunk to process.
 * @param key The Gemini API key to use.
 * @returns The processed text from the API.
 */
async function callGemini(chunk: string, key: string): Promise<string> {
    try {
        if (!key) {
            throw new Error("Gemini API key is missing.");
        }
        const ai = new GoogleGenAI({ apiKey: key });

        const prompt = `Please clean and correct any grammatical errors in the following text. The text is a fragment of a larger document. Return only the cleaned text itself, without any introductory phrases like "Here is the cleaned text:" or any other commentary.
        
        TEXT FRAGMENT:
        ---
        ${chunk}
        ---
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            return `[API Error: ${error.message}]`;
        }
        return `[API Error: An unknown error occurred]`;
    }
}

/**
 * Splits a long text into smaller chunks.
 * @param text The full text to split.
 * @param size The maximum size of each chunk.
 * @returns An array of text chunks.
 */
function chunkText(text: string, size: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += size) {
        chunks.push(text.substring(i, i + size));
    }
    return chunks;
}

/**
 * Processes a large text by splitting it into chunks, and calling the Gemini API
 * for each chunk using a rotating list of API keys.
 * @param text The full text to process.
 * @param keys An array of Gemini API keys.
 * @param onProgress A callback to report progress.
 * @param cancelRef A ref object to signal cancellation.
 * @returns The final, combined, and processed text.
 */
export async function processTextWithKeyRotation(
    text: string, 
    keys: string[],
    onProgress: (message: string) => void,
    cancelRef: React.MutableRefObject<boolean>
): Promise<string> {
    const chunks = chunkText(text, CHUNK_SIZE);
    let combinedResult = '';
    let keyIndex = 0;

    onProgress(`Đã chia văn bản thành ${chunks.length} đoạn. Bắt đầu xử lý...`);

    for (let i = 0; i < chunks.length; i++) {
        if (cancelRef.current) {
            onProgress('--- Quá trình xử lý đã được dừng bởi người dùng ---');
            break;
        }

        const chunk = chunks[i];
        const currentKey = keys[keyIndex];
        
        const shortKey = `${currentKey.substring(0, 4)}...${currentKey.substring(currentKey.length - 4)}`;
        onProgress(`Đang xử lý đoạn ${i + 1}/${chunks.length} với key: ${shortKey}`);
        
        const processedChunk = await callGemini(chunk, currentKey);
        combinedResult += processedChunk + ' ';

        keyIndex = (keyIndex + 1) % keys.length;

        // Add delay before the next request, but not after the last one
        if (i < chunks.length - 1) {
             if (cancelRef.current) {
                onProgress('--- Quá trình xử lý đã được dừng bởi người dùng ---');
                break;
            }
            onProgress(`Chờ ${REQUEST_DELAY / 1000} giây trước khi tiếp tục...`);
            await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY));
        }
    }
    
    if (!cancelRef.current) {
        onProgress('Hoàn tất xử lý!');
    }
    return combinedResult;
}