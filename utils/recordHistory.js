import { savePasswordHistory, saveToolHistory } from '../utils/userApi';
import { USER_TOKEN_KEY } from '../utils/userApi';

export function getStoredUserToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USER_TOKEN_KEY);
}

export async function recordPasswordHistory({ generatedPassword, toolName }) {
  const token = getStoredUserToken();
  if (!token || !generatedPassword) return null;
  try {
    return await savePasswordHistory({ generatedPassword, toolName }, token);
  } catch {
    return null;
  }
}

export async function recordToolHistory({
  toolName,
  actionType,
  originalFileName,
  result,
  fileType,
  metadata
}) {
  const token = getStoredUserToken();
  if (!token || !toolName) return null;

  try {
    return await saveToolHistory(
      {
        toolName,
        actionType: actionType || 'process',
        originalFileName: originalFileName || result?.downloadFilename || null,
        cloudinaryUrl: result?.cloudinaryUrl || null,
        cloudinaryPublicId: result?.publicId || null,
        resourceType: result?.resourceType || null,
        downloadUrl: result?.downloadUrl || null,
        fileType: fileType || guessFileType(originalFileName || result?.downloadFilename),
        fileSize: result?.fileSize || null,
        metadata: metadata || {}
      },
      token
    );
  } catch {
    return null;
  }
}

function guessFileType(name = '') {
  const ext = String(name).split('.').pop()?.toLowerCase();
  if (!ext) return null;
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) return 'image';
  if (ext === 'pdf') return 'pdf';
  if (['mp4', 'mov', 'avi', 'webm', 'mkv'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'm4a', 'aac', 'ogg'].includes(ext)) return 'audio';
  return ext;
}
