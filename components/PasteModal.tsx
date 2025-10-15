import React, { useState } from 'react';

interface PasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: string) => void;
}

const PasteModal: React.FC<PasteModalProps> = ({ isOpen, onClose, onImport }) => {
  const [pastedData, setPastedData] = useState('');

  const handleImport = () => {
    onImport(pastedData);
    setPastedData('');
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose} aria-modal="true" role="dialog">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Paste from Excel</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-2" id="paste-instructions">
            Paste your data below. Ensure columns are in the order: <span className="font-semibold">Name, Marks, Section</span>.
            Data copied from Excel should be tab-separated.
          </p>
          <textarea
            className="w-full h-48 p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder={`Olivia Smith\t17.5\tA\nLiam Johnson\t19\tA\n...`}
            value={pastedData}
            onChange={(e) => setPastedData(e.target.value)}
            aria-labelledby="paste-instructions"
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Import Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasteModal;
