
import React, { useState } from 'react';
import { CopyIcon } from './icons/CopyIcon';

interface ResultsSectionProps {
    outputText: string;
    isProcessing: boolean;
}

export const ResultsSection: React.FC<ResultsSectionProps> = ({ outputText, isProcessing }) => {
    const [copyStatus, setCopyStatus] = useState<string>('Copy');

    const handleCopy = () => {
        if (!outputText) return;
        navigator.clipboard.writeText(outputText).then(() => {
            setCopyStatus('Copied!');
            setTimeout(() => setCopyStatus('Copy'), 2000);
        }, (err) => {
            setCopyStatus('Failed!');
            console.error('Could not copy text: ', err);
            setTimeout(() => setCopyStatus('Copy'), 2000);
        });
    };

    const handleDownload = () => {
        if (!outputText.trim()) {
            return;
        }
        const blob = new Blob([outputText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'extracted_text.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <section className="p-4 md:p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-indigo-500">3. Kết quả</h2>
            <div className="relative mb-4">
                <textarea
                    id="outputText"
                    readOnly
                    value={outputText}
                    className="w-full h-64 p-4 text-gray-800 bg-gray-100 border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-300"
                    placeholder={isProcessing ? "" : "Kết quả sẽ được hiển thị ở đây..."}
                ></textarea>
                <button
                    onClick={handleCopy}
                    className="absolute top-3 right-3 p-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition duration-300"
                    aria-label="Copy to clipboard"
                >
                    <CopyIcon className="h-5 w-5" />
                </button>
            </div>
            <button
                onClick={handleDownload}
                className="w-full px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition duration-300"
            >
                Tải xuống file (.txt)
            </button>
        </section>
    );
};
