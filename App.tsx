// Fix: Add a triple-slash directive to include Google Maps type definitions.
/// <reference types="google.maps" />

import React, { useState, useCallback } from 'react';
import { Pole, Cable, Tool, Equipment, SelectedElement } from './types';
import MapWrapper from './components/MapWrapper';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';

function App() {
  const [poles, setPoles] = useState<Pole[]>([]);
  const [cables, setCables] = useState<Cable[]>([]);
  const [selectedTool, setSelectedTool] = useState<Tool>('SELECT');
  const [selectedElement, setSelectedElement] = useState<SelectedElement | null>(null);
  const [cableStartPoleId, setCableStartPoleId] = useState<string | null>(null);

  const handleMapClick = useCallback((coords: google.maps.LatLngLiteral) => {
    if (selectedTool === 'POLE') {
      const newPole: Pole = {
        id: `pole_${Date.now()}`,
        name: `Pole ${poles.length + 1}`,
        position: coords,
        equipment: [],
      };
      setPoles(prev => [...prev, newPole]);
    }
  }, [selectedTool, poles.length]);

  const handlePoleClick = useCallback((poleId: string) => {
    if (selectedTool === 'SELECT') {
      setSelectedElement({ type: 'POLE', id: poleId });
    } else if (selectedTool === 'CABLE') {
      if (!cableStartPoleId) {
        setCableStartPoleId(poleId);
      } else {
        if (cableStartPoleId !== poleId) {
          const newCable: Cable = {
            id: `cable_${Date.now()}`,
            startPoleId: cableStartPoleId,
            endPoleId: poleId,
            equipment: [],
            type: 'Standard ACSR',
          };
          setCables(prev => [...prev, newCable]);
        }
        setCableStartPoleId(null);
      }
    }
  }, [selectedTool, cableStartPoleId]);
  
  const handleCableClick = useCallback((cableId: string) => {
    if (selectedTool === 'SELECT') {
        setSelectedElement({ type: 'CABLE', id: cableId });
    }
  }, [selectedTool]);

  const handleUpdateElement = useCallback((elementId: string, type: 'POLE' | 'CABLE', updatedData: Partial<Pole> | Partial<Cable>) => {
    if (type === 'POLE') {
        setPoles(poles => poles.map(p => p.id === elementId ? { ...p, ...updatedData } : p));
    } else {
        setCables(cables => cables.map(c => c.id === elementId ? { ...c, ...updatedData } : c));
    }
  }, []);

  const handleDeleteElement = useCallback((elementId: string, type: 'POLE' | 'CABLE') => {
      if (type === 'POLE') {
          setPoles(poles => poles.filter(p => p.id !== elementId));
          // Also delete cables connected to this pole
          setCables(cables => cables.filter(c => c.startPoleId !== elementId && c.endPoleId !== elementId));
          if(selectedElement?.id === elementId) setSelectedElement(null);
      } else {
          setCables(cables => cables.filter(c => c.id !== elementId));
          if(selectedElement?.id === elementId) setSelectedElement(null);
      }
  }, [selectedElement]);

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(tool);
    setCableStartPoleId(null); // Reset cable drawing state when changing tools
    if (tool !== 'SELECT') {
      setSelectedElement(null);
    }
  };

  return (
    <div className="flex h-screen w-screen text-white bg-gray-800 font-sans">
      <Toolbar 
        selectedTool={selectedTool} 
        onToolSelect={handleToolSelect} 
      />
      <main className="flex-1 flex h-full">
        <div className="flex-grow h-full relative">
          <MapWrapper
            poles={poles}
            cables={cables}
            onMapClick={handleMapClick}
            onPoleClick={handlePoleClick}
            onCableClick={handleCableClick}
            selectedTool={selectedTool}
            cableStartPoleId={cableStartPoleId}
          />
        </div>
        <Sidebar 
          poles={poles} 
          cables={cables} 
          selectedElement={selectedElement}
          onUpdateElement={handleUpdateElement}
          onDeleteElement={handleDeleteElement}
        />
      </main>
    </div>
  );
}

export default App;