
import React, { useState, useMemo } from 'react';
import { Pole, Cable, SelectedElement, Equipment } from '../types';
import { AVAILABLE_EQUIPMENT } from '../constants';

interface SidebarProps {
  poles: Pole[];
  cables: Cable[];
  selectedElement: SelectedElement | null;
  onUpdateElement: (id: string, type: 'POLE' | 'CABLE', data: Partial<Pole> | Partial<Cable>) => void;
  onDeleteElement: (id: string, type: 'POLE' | 'CABLE') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ poles, cables, selectedElement, onUpdateElement, onDeleteElement }) => {
  const [activeTab, setActiveTab] = useState<'DETAILS' | 'SUMMARY'>('DETAILS');

  const selectedPole = useMemo(() => 
    selectedElement?.type === 'POLE' ? poles.find(p => p.id === selectedElement.id) : null, 
  [poles, selectedElement]);
  
  const selectedCable = useMemo(() =>
    selectedElement?.type === 'CABLE' ? cables.find(c => c.id === selectedElement.id) : null,
  [cables, selectedElement]);
  
  const projectSummary = useMemo(() => {
    const summary = new Map<string, { name: string; quantity: number }>();
    [...poles, ...cables].forEach(element => {
      element.equipment.forEach(eq => {
        const existing = summary.get(eq.name);
        if (existing) {
          summary.set(eq.name, { ...existing, quantity: existing.quantity + eq.quantity });
        } else {
          summary.set(eq.name, { name: eq.name, quantity: eq.quantity });
        }
      });
    });
    return Array.from(summary.values());
  }, [poles, cables]);


  return (
    <aside className="w-96 bg-gray-900 h-full shadow-2xl flex flex-col z-10 p-4 shrink-0">
      <div className="flex border-b border-gray-700 mb-4">
        <TabButton name="Details" isActive={activeTab === 'DETAILS'} onClick={() => setActiveTab('DETAILS')} />
        <TabButton name="Summary" isActive={activeTab === 'SUMMARY'} onClick={() => setActiveTab('SUMMARY')} />
      </div>

      <div className="flex-grow overflow-y-auto">
        {activeTab === 'DETAILS' && (
          <div>
            {!selectedElement && <p className="text-gray-400 text-center mt-8">Select a pole or cable on the map to see details.</p>}
            {selectedPole && <ElementDetails key={selectedPole.id} element={selectedPole} type="POLE" onUpdate={onUpdateElement} onDelete={onDeleteElement} />}
            {selectedCable && <ElementDetails key={selectedCable.id} element={selectedCable} type="CABLE" onUpdate={onUpdateElement} onDelete={onDeleteElement} />}
          </div>
        )}
        {activeTab === 'SUMMARY' && (
          <div>
            <h2 className="text-xl font-bold text-amber-400 mb-4">Project Equipment Summary</h2>
            {projectSummary.length === 0 ? <p className="text-gray-400">No equipment added yet.</p> : (
              <ul className="space-y-2">
                {projectSummary.map(item => (
                  <li key={item.name} className="flex justify-between items-center bg-gray-800 p-2 rounded">
                    <span className="text-gray-300">{item.name}</span>
                    <span className="font-bold text-white bg-gray-700 px-2 py-1 text-sm rounded">{item.quantity}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

interface TabButtonProps {
    name: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ name, isActive, onClick }) => (
    <button onClick={onClick} className={`flex-1 py-2 text-sm font-medium transition-colors duration-200 ${isActive ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-400 hover:text-white'}`}>
        {name}
    </button>
);


interface ElementDetailsProps {
    element: Pole | Cable;
    type: 'POLE' | 'CABLE';
    onUpdate: (id: string, type: 'POLE' | 'CABLE', data: Partial<Pole> | Partial<Cable>) => void;
    onDelete: (id: string, type: 'POLE' | 'CABLE') => void;
}

const ElementDetails: React.FC<ElementDetailsProps> = ({ element, type, onUpdate, onDelete }) => {
    const [name, setName] = useState('name' in element ? element.name : '');
    const [cableType, setCableType] = useState('type' in element ? element.type : '');

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
        if (type === 'POLE') {
            onUpdate(element.id, type, { name: e.target.value });
        }
    };
    
    const handleCableTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCableType(e.target.value);
        if (type === 'CABLE') {
            onUpdate(element.id, type, { type: e.target.value });
        }
    };

    const addEquipment = (equipment: { id: string; name: string }, quantity: number) => {
        if (!equipment || quantity <= 0) return;
        
        const existingEq = element.equipment.find(e => e.name === equipment.name);
        let newEquipmentList: Equipment[];
        if (existingEq) {
            newEquipmentList = element.equipment.map(e => e.name === equipment.name ? { ...e, quantity: e.quantity + quantity } : e);
        } else {
            newEquipmentList = [...element.equipment, { id: equipment.id, name: equipment.name, quantity }];
        }
        onUpdate(element.id, type, { equipment: newEquipmentList });
    };

    const removeEquipment = (equipmentName: string) => {
        const newEquipmentList = element.equipment.filter(e => e.name !== equipmentName);
        onUpdate(element.id, type, { equipment: newEquipmentList });
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-amber-400">{type === 'POLE' ? 'Pole Details' : 'Cable Details'}</h2>
                <button onClick={() => onDelete(element.id, type)} className="text-red-500 hover:text-red-400 text-xs">DELETE</button>
            </div>
            
            {type === 'POLE' && (
                <div>
                    <label className="text-xs text-gray-400">Pole Name</label>
                    <input type="text" value={name} onChange={handleNameChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                </div>
            )}
            {type === 'CABLE' && (
                <div>
                    <label className="text-xs text-gray-400">Cable Type</label>
                    <input type="text" value={cableType} onChange={handleCableTypeChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                </div>
            )}
            
            <div>
                <h3 className="font-bold mb-2 text-gray-300">Equipment</h3>
                <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {element.equipment.length === 0 && <li className="text-gray-500 text-sm">No equipment added.</li>}
                    {element.equipment.map(eq => (
                        <li key={eq.id} className="flex justify-between items-center bg-gray-800 p-2 rounded text-sm">
                            <span className="text-gray-300">{eq.name}</span>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white bg-gray-700 px-2 py-0.5 text-xs rounded">{eq.quantity}</span>
                                <button onClick={() => removeEquipment(eq.name)} className="text-red-600 hover:text-red-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            
            <AddEquipmentForm onAdd={addEquipment} />
        </div>
    );
};


interface AddEquipmentFormProps {
    onAdd: (equipment: { id: string; name: string }, quantity: number) => void;
}
const AddEquipmentForm: React.FC<AddEquipmentFormProps> = ({ onAdd }) => {
    const [selectedEqId, setSelectedEqId] = useState<string>(AVAILABLE_EQUIPMENT[0].id);
    const [quantity, setQuantity] = useState(1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const equipment = AVAILABLE_EQUIPMENT.find(eq => eq.id === selectedEqId);
        if (equipment) {
            onAdd(equipment, quantity);
            setQuantity(1);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <h4 className="font-bold mb-3 text-gray-300">Add New Equipment</h4>
            <div className="space-y-3">
                <select 
                    value={selectedEqId} 
                    onChange={e => setSelectedEqId(e.target.value)} 
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                    {AVAILABLE_EQUIPMENT.map(eq => <option key={eq.id} value={eq.id}>{eq.name}</option>)}
                </select>
                <input 
                    type="number" 
                    value={quantity} 
                    onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10)))}
                    min="1"
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded transition-colors">
                    Add Equipment
                </button>
            </div>
        </form>
    )
}

export default Sidebar;
