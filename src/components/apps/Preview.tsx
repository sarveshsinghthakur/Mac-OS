import { useEffect, useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { FileSystem, FileNode } from '@/services/fileSystem';
import { FileIcon } from '@/components/icons/FileIcon';
import { cn } from '@/utils';

const Preview: React.FC<{ windowId: string }> = ({ windowId }) => {
  const theme = useSystemStore((s) => s.theme);
  const windowData = useWindowStore((s) => s.windows[windowId]?.data) as { fileId?: string } | undefined;
  const fileId = windowData?.fileId;
  const [file, setFile] = useState<FileNode | null>(null);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const loadFile = async () => {
      if (fileId) {
        const f = await FileSystem.getById(fileId);
        if (f) setFile(f);
        else setFile(null);
      } else {
        setFile(null);
      }
    };
    loadFile();
  }, [fileId]);

  if (!file) {
    return (
      <div className={cn('w-full h-full flex items-center justify-center', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
        <div className="text-center">
          <FileIcon node={{ id: 'x', parentId: null, name: 'No File', type: 'file', path: '/x', size: 0, createdAt: 0, modifiedAt: 0, trashed: false, favorite: false, tags: [] }} size={64} />
          <p className="mt-2 text-sm opacity-60">No file selected</p>
        </div>
      </div>
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mime = file.mimeType ?? '';
  const isImage = mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'heic', 'webp', 'svg'].includes(ext);
  const isPdf = ext === 'pdf' || mime === 'application/pdf';
  const isText = mime.startsWith('text/') || ['txt', 'md', 'rtf'].includes(ext);

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-9 flex items-center px-3 gap-2 border-b text-xs', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <span className="font-semibold truncate">{file.name}</span>
        <div className="flex-1" />
        <button onClick={() => setZoom(Math.max(25, zoom - 25))} className={cn('w-6 h-6 rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>−</button>
        <span className="w-12 text-center opacity-60">{zoom}%</span>
        <button onClick={() => setZoom(Math.min(400, zoom + 25))} className={cn('w-6 h-6 rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>+</button>
        <button onClick={() => setZoom(100)} className={cn('px-2 py-0.5 text-[10px] rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>Fit</button>
      </div>
      <div className="flex-1 overflow-auto flex items-center justify-center p-8" style={{ background: theme === 'dark' ? '#0A0A0A' : '#F5F5F7' }}>
        {isImage && (
          <div
            className="bg-gradient-to-br from-yellow-300 via-pink-300 to-purple-400 flex items-center justify-center shadow-2xl"
            style={{ width: 400 * (zoom / 100), height: 300 * (zoom / 100), borderRadius: 8 }}
          >
            <span className="text-6xl">🖼️</span>
          </div>
        )}
        {isPdf && (
          <div className="bg-white shadow-2xl p-12 max-w-2xl text-gray-900" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center' }}>
            <h1 className="text-2xl font-bold mb-4">{file.name}</h1>
            <div className="text-sm text-gray-600 space-y-2">
              <p>This is a preview of a PDF document.</p>
              <p>In a real application, the actual PDF content would render here using PDF.js or similar.</p>
              <p>For this demo, file metadata is shown.</p>
              {file.content && (
                <pre className="mt-4 p-4 bg-gray-100 rounded text-xs whitespace-pre-wrap">{file.content}</pre>
              )}
            </div>
          </div>
        )}
        {isText && (
          <div className={cn('max-w-2xl p-8 rounded-lg shadow-lg', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
            <pre className="whitespace-pre-wrap font-mono text-sm" style={{ fontSize: `${14 * (zoom / 100)}px` }}>
              {file.content}
            </pre>
          </div>
        )}
        {!isImage && !isPdf && !isText && (
          <div className="text-center">
            <FileIcon node={file} size={128} />
            <p className="mt-4 text-sm opacity-60">No preview available for this file type</p>
            <p className="text-xs opacity-40 mt-1">.{ext}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export { Preview };
