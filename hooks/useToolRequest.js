import { useState, useCallback } from 'react';
import { recordToolHistory, recordPasswordHistory } from '../utils/recordHistory';
import { useToolHistoryContext } from '../context/ToolHistoryContext';

export default function useToolRequest() {
  const toolCtx = useToolHistoryContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const run = useCallback(async (requestFn, meta = {}) => {
    setError('');
    setResult(null);

    try {
      setLoading(true);
      const data = await requestFn();
      setResult(data);

      if (meta.savePassword && data?.password) {
        recordPasswordHistory({
          generatedPassword: data.password,
          toolName: meta.toolName || 'Password Generator'
        });
      } else {
        const toolName = meta.toolName || toolCtx?.toolName;
        const shouldSave =
          toolName &&
          meta.saveHistory !== false &&
          toolCtx?.isFileTool &&
          (data?.downloadUrl || data?.cloudinaryUrl || data?.results?.length);
        if (shouldSave) {
          recordToolHistory({
            toolName,
            originalFileName: meta.originalFileName,
            result: data,
            fileType: meta.fileType,
            metadata: meta.metadata
          });
        }
      }

      return data;
    } catch (err) {
      setError(err.message || 'Request failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toolCtx?.toolName, toolCtx?.isFileTool]);

  const reset = useCallback(() => {
    setError('');
    setResult(null);
    setLoading(false);
  }, []);

  return { loading, error, result, run, reset, setError };
}
