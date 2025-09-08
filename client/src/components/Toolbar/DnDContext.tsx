import React, { createContext, useContext, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react';


type DnDContextType = [string | null, Dispatch<SetStateAction<string | null>>];

// Create context with default value
const DnDContext = createContext<DnDContextType>([null, () => {}]);

// Define provider props type
interface DnDProviderProps {
  children: ReactNode;
}

// Context provider
export const DnDProvider: React.FC<DnDProviderProps> = ({ children }) => {
  const [type, setType] = useState<string | null>(null);

  return (
    <DnDContext.Provider value={[type, setType]}>
      {children}
    </DnDContext.Provider>
  );
};

export default DnDContext;

// Custom hook to use DnD context
export const useDnD = (): DnDContextType => {
  return useContext(DnDContext);
};
