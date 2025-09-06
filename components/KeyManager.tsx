
import React from 'react';

interface KeyManagerProps {
    keyStatus: string;
    onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const KeyManager: React.FC<KeyManagerProps> = ({ keyStatus, onFileChange }) => {
    return (
        <section className="p-4 md:p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-bold mb-4 text-indigo-500">1. Quản lý Gemini Keys</h2>
            <div className="flex flex-col md:flex-row items-center gap-4">
                <label className="w-full md:w-auto px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition duration-300 cursor-pointer text-center">
                    Browse file TXT
                    <input
                        type="file"
                        accept=".txt"
                        onChange={onFileChange}
                        className="hidden"
                    />
                </label>
                <div className="flex-grow text-sm md:text-base text-gray-600 font-semibold md:ml-4 text-center md:text-left">
                    {keyStatus}
                </div>
            </div>
        </section>
    );
};
