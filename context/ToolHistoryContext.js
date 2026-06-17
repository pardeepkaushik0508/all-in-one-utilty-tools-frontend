import { createContext, useContext } from 'react';
import RetentionNotice from '../components/auth/RetentionNotice';

const ToolHistoryContext = createContext({ toolName: null, isFileTool: false });

export function ToolHistoryProvider({ toolName, isFileTool = true, children }) {
  return (
    <ToolHistoryContext.Provider value={{ toolName, isFileTool }}>
      {isFileTool && <RetentionNotice className="mb-4" />}
      {children}
    </ToolHistoryContext.Provider>
  );
}

export function useToolHistoryContext() {
  return useContext(ToolHistoryContext);
}
