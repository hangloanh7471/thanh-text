import React, { useState, useCallback, useRef } from 'react';
import { KeyManager } from './components/KeyManager';
import { InputSection } from './components/InputSection';
import { ResultsSection } from './components/ResultsSection';
import { processTextWithKeyRotation } from './services/geminiService';

const App: React.FC = () => {
    const [geminiKeys, setGeminiKeys] = useState<string[]>([]);
    const [keyStatus, setKeyStatus] = useState<string>('Chưa có key nào được tải.');
    const [inputText, setInputText] = useState<string>('');
    const [outputText, setOutputText] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    
    const isProcessingRef = useRef(isProcessing);
    isProcessingRef.current = isProcessing;
    const cancelProcessingRef = useRef(false);


    const handleKeyFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            const keys = content.split('\n').map(key => key.trim()).filter(key => key.length > 0);
            setGeminiKeys(keys);
            setKeyStatus(`Đã tải ${keys.length} Gemini key.`);
        };
        reader.readAsText(file);
    };

    const handleImportTxtFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            setInputText(e.target?.result as string);
        };
        reader.readAsText(file);
    };
    
    const onProgressUpdate = (message: string) => {
      if (isProcessingRef.current || message.includes('dừng')) {
        setOutputText(prev => `${prev}\n${message}`);
      }
    };

    const handleStop = () => {
        cancelProcessingRef.current = true;
    };

    const handleExtract = useCallback(async () => {
        if (!inputText.trim()) {
            alert('Vui lòng nhập hoặc import văn bản để trích xuất.');
            return;
        }
        if (geminiKeys.length === 0) {
            alert('Vui lòng tải tệp chứa Gemini key trước.');
            return;
        }
        if (isProcessing) {
            return;
        }

        setIsProcessing(true);
        cancelProcessingRef.current = false;
        setOutputText("Đang lọc thẻ code và chuẩn bị văn bản...");

        try {
            // Function to strip HTML/XML tags and extra whitespace
            const cleanText = (rawText: string): string => {
                try {
                    const parser = new DOMParser();
                    // 'text/html' is more lenient and handles malformed markup gracefully
                    const doc = parser.parseFromString(rawText, 'text/html');
                    const cleaned = doc.body.textContent || "";
                    // Collapse multiple whitespace characters into a single space
                    return cleaned.replace(/\s\s+/g, ' ').trim();
                } catch (e) {
                    console.error("Could not parse and clean text, falling back to raw text.", e);
                    return rawText;
                }
            };
            
            const textToProcess = cleanText(inputText);

            if (!textToProcess) {
                setOutputText("Không tìm thấy nội dung văn bản để xử lý sau khi lọc.");
                setIsProcessing(false);
                return;
            }

            setOutputText("Văn bản đã được lọc. Bắt đầu xử lý với Gemini...");
            
            const result = await processTextWithKeyRotation(textToProcess, geminiKeys, onProgressUpdate, cancelProcessingRef);
            
            if (cancelProcessingRef.current) {
                setOutputText(prev => `${prev}\n\n--- Kết quả một phần ---\n${result.trim()}`);
            } else {
                setOutputText(result.trim());
            }

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            setOutputText(`Đã xảy ra lỗi: ${errorMessage}`);
            console.error('Lỗi khi xử lý:', error);
        } finally {
            setIsProcessing(false);
        }
    }, [inputText, geminiKeys, isProcessing]);

    return (
        <div className="flex items-start justify-center min-h-screen p-4 md:p-8">
            <div className="container w-full max-w-4xl bg-white rounded-xl shadow-lg p-6 md:p-8 space-y-8">
                <header className="text-center">
                    <h1 className="text-3xl md:text-4xl font-bold text-indigo-600">Công cụ Trích xuất Văn bản</h1>
                    <p className="text-gray-600 mt-2">Quản lý khóa Gemini và trích xuất nội dung văn bản một cách hiệu quả.</p>
                </header>

                <main className="space-y-6">
                    <KeyManager
                        keyStatus={keyStatus}
                        onFileChange={handleKeyFileChange}
                    />
                    <InputSection
                        inputText={inputText}
                        onInputChange={(e) => setInputText(e.target.value)}
                        onImportFile={handleImportTxtFile}
                        onExtract={handleExtract}
                        onStop={handleStop}
                        isProcessing={isProcessing}
                    />
                    <ResultsSection
                        outputText={outputText}
                        isProcessing={isProcessing}
                    />
                </main>
            </div>
        </div>
    );
};

export default App;