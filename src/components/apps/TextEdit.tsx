import { useEffect, useState, useRef } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { FileSystem, FileNode, useFileSystem } from '@/services/fileSystem';
import { cn } from '@/utils';

const TextEdit: React.FC<{ windowId: string }> = ({ windowId }) => {
  const theme = useSystemStore((s) => s.theme);
  const windowData = useWindowStore((s) => s.windows[windowId]?.data) as { fileId?: string } | undefined;
  const fileId = windowData?.fileId;
  const fs = useFileSystem();
  const [file, setFile] = useState<FileNode | null>(null);
  const [content, setContent] = useState('Untitled document\n\nStart typing here...');
  const [saved, setSaved] = useState(true);
  const [fontSize, setFontSize] = useState(14);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    const loadFile = async () => {
      isLoadingRef.current = true;
      if (fileId) {
        const f = await FileSystem.getById(fileId);
        if (f) {
          setFile(f);
          setContent(f.content ?? '');
        } else {
          setFile(null);
          setContent('Untitled document\n\nStart typing here...');
        }
      } else {
        setFile(null);
        setContent('Untitled document\n\nStart typing here...');
      }
      setSaved(true);
      setTimeout(() => { isLoadingRef.current = false; }, 50);
    };
    loadFile();
  }, [fileId, fs]);

  useEffect(() => {
    if (!file || isLoadingRef.current) return;
    if (file.content === content) {
      setSaved(true);
      return;
    }
    setSaved(false);
    if (autoSaveEnabled) {
      const t = setTimeout(() => {
        FileSystem.setContent(file.id, content);
        setSaved(true);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [content, file, autoSaveEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (file) {
          FileSystem.setContent(file.id, content);
          setSaved(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [content, file]);

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-9 flex items-center px-3 gap-2 border-b text-xs', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <span className="font-semibold">{file?.name ?? 'Untitled'}</span>
        {!saved && <span className="opacity-50">• Edited</span>}
        {saved && file && <span className="opacity-50">• {autoSaveEnabled ? 'Saved' : 'Up to date'}</span>}
        <div className="flex-1" />
        <label className="flex items-center gap-1.5 text-[10px] opacity-70">
          <input
            type="checkbox"
            checked={autoSaveEnabled}
            onChange={(e) => setAutoSaveEnabled(e.target.checked)}
            className="rounded"
          />
          Auto-save
        </label>
        <div className="w-px h-4 bg-current opacity-20 mx-1" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFontSize(Math.max(10, fontSize - 1))}
            className={cn('w-5 h-5 rounded flex items-center justify-center text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
          >A-</button>
          <span className="text-xs opacity-60 w-8 text-center">{fontSize}px</span>
          <button
            onClick={() => setFontSize(Math.min(24, fontSize + 1))}
            className={cn('w-5 h-5 rounded flex items-center justify-center text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
          >A+</button>
        </div>
      </div>
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        spellCheck={false}
        className={cn(
          'flex-1 w-full p-8 outline-none resize-none font-mono',
          theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900'
        )}
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
      />
    </div>
  );
};

export { TextEdit };
