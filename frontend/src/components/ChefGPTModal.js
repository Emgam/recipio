
import React from 'react';
import ChefGPTChat from './chefgpt';

const ChefGPTModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75" 
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-transparent rounded-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <ChefGPTChat onClose={onClose} />
        </div>
      </div>
    </div>
  );
};

export default ChefGPTModal;