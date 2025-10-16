
import React from 'react';
import { Tool } from '../types';
import { SelectIcon } from './icons/SelectIcon';
import { PoleIcon } from './icons/PoleIcon';
import { CableIcon } from './icons/CableIcon';

interface ToolbarProps {
  selectedTool: Tool;
  onToolSelect: (tool: Tool) => void;
}

const tools: { id: Tool; name: string; icon: React.ReactNode }[] = [
  { id: 'SELECT', name: 'Select / Details', icon: <SelectIcon /> },
  { id: 'POLE', name: 'Add Pole', icon: <PoleIcon /> },
  { id: 'CABLE', name: 'Add Cable', icon: <CableIcon /> },
];

const Toolbar: React.FC<ToolbarProps> = ({ selectedTool, onToolSelect }) => {
  return (
    <div className="bg-gray-900 shadow-lg p-2 flex flex-col items-center space-y-4 z-10">
      <h1 className="text-xl font-bold text-amber-400 tracking-wider mt-2">DSS</h1>
      <div className="flex-grow flex flex-col items-center space-y-4 pt-8">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => onToolSelect(tool.id)}
            title={tool.name}
            className={`p-3 rounded-lg transition-colors duration-200 ease-in-out ${
              selectedTool === tool.id
                ? 'bg-amber-500 text-white shadow-md'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white'
            }`}
          >
            {tool.icon}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
