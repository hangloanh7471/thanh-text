import React from 'react';

interface InputSectionProps {
    inputText: string;
    onInputChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
    onImportFile: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onExtract: () => void;
    onStop: () => void;
    isProcessing: boolean;
}

export const InputSection: React.FC<InputSectionProps> = ({ inputText, onInputChange, onImportFile, onExtract, onStop, isProcessing }) => {
    return (
        <section className="p-4 md:p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-indigo-500">2. Nhập liệu & Trích xuất</h2>
            <div className="mb-4">
                <label htmlFor="inputText" className="block text-gray-700 font-semibold mb-2">Nhập văn bản:</label>
                <textarea
                    id="inputText"
                    value={inputText}
                    onChange={onInputChange}
                    className="w-full h-64 p-4 text-gray-800 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-300 resize-y"
                    placeholder="Dán văn bản hoặc import từ file."
                    disabled={isProcessing}
                ></textarea>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <label className={`w-full px-6 py-3 font-bold rounded-lg transition duration-300 text-center flex items-center justify-center ${isProcessing ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 cursor-pointer'}`}>
                    Import File (.txt, .ttml)
                    <input type="file" onChange={onImportFile} accept=".txt,.ttml" className="hidden" disabled={isProcessing} />
                </label>
                <input
                    type="text"
                    onClick={() => !isProcessing && alert('Việc import trực tiếp từ Google Docs yêu cầu API. Vui lòng sao chép nội dung và dán vào ô văn bản.')}
                    readOnly
                    className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${isProcessing ? 'bg-gray-200 cursor-not-allowed' : 'bg-white cursor-pointer'}`}
                    placeholder="Paste link Google Docs..."
                />
            </div>

            <button
                onClick={isProcessing ? onStop : onExtract}
                className={`w-full px-6 py-4 text-white font-bold text-lg rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition duration-300 ${
                    isProcessing 
                        ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' 
                        : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
                }`}
            >
                {isProcessing ? 'Dừng' : 'Trích xuất Văn bản'}
            </button>
        </section>
    );
};