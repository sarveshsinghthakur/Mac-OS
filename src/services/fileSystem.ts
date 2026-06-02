import { useEffect, useState } from 'react';

export type FileNodeType = 'file' | 'folder' | 'application' | 'symlink';

export interface FileNode {
  id: string;
  parentId: string | null;
  name: string;
  type: FileNodeType;
  path: string;
  mimeType?: string;
  content?: string;
  size: number;
  createdAt: number;
  modifiedAt: number;
  trashed: boolean;
  favorite: boolean;
  tags: string[];
  color?: string;
  icon?: string;
  appId?: string;
  readonly?: boolean;
  system?: boolean;
  hidden?: boolean;
}

export interface ClipboardItem {
  id: string;
  op: 'copy' | 'cut';
  nodeId: string;
  timestamp: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

const DB_NAME = 'macos-filesystem';
const DB_VERSION = 1;
const STORE_NODES = 'nodes';
const STORE_TAGS = 'tags';
const STORE_META = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

const openDB = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NODES)) {
        const store = db.createObjectStore(STORE_NODES, { keyPath: 'id' });
        store.createIndex('parentId', 'parentId', { unique: false });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('trashed', 'trashed', { unique: false });
        store.createIndex('path', 'path', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_TAGS)) {
        db.createObjectStore(STORE_TAGS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
};

const tx = async (mode: IDBTransactionMode, stores: string[]) => {
  const db = await openDB();
  return db.transaction(stores, mode);
};

const promisifyRequest = <T>(req: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const id = (prefix = 'f') => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-red', name: 'Red', color: '#FF3B30' },
  { id: 'tag-orange', name: 'Orange', color: '#FF9500' },
  { id: 'tag-yellow', name: 'Yellow', color: '#FFCC00' },
  { id: 'tag-green', name: 'Green', color: '#34C759' },
  { id: 'tag-blue', name: 'Blue', color: '#007AFF' },
  { id: 'tag-purple', name: 'Purple', color: '#AF52DE' },
  { id: 'tag-gray', name: 'Gray', color: '#8E8E93' },
];

const SEED_KEY = 'filesystem-seeded-v1';

const seedData = (): FileNode[] => {
  const now = Date.now();
  const folders: FileNode[] = [];
  const files: FileNode[] = [];

  const rootId = 'root';
  folders.push({
    id: rootId,
    parentId: null,
    name: 'Macintosh HD',
    type: 'folder',
    path: '/',
    size: 0,
    createdAt: now,
    modifiedAt: now,
    trashed: false,
    favorite: false,
    tags: [],
    system: true,
  });

  const makeFolder = (name: string, parentId: string, options: Partial<FileNode> = {}): FileNode => {
    const parent = folders.find((f) => f.id === parentId)!;
    const node: FileNode = {
      id: id('dir'),
      parentId,
      name,
      type: 'folder',
      path: parent.path === '/' ? `/${name}` : `${parent.path}/${name}`,
      size: 0,
      createdAt: options.createdAt ?? now,
      modifiedAt: options.modifiedAt ?? now,
      trashed: false,
      favorite: options.favorite ?? false,
      tags: options.tags ?? [],
      icon: options.icon,
      system: options.system,
      hidden: options.hidden,
    };
    folders.push(node);
    return node;
  };

  const makeFile = (
    name: string,
    parentId: string,
    content: string,
    mimeType: string,
    options: Partial<FileNode> = {}
  ): FileNode => {
    const parent = folders.find((f) => f.id === parentId)!;
    const node: FileNode = {
      id: id('file'),
      parentId,
      name,
      type: 'file',
      path: parent.path === '/' ? `/${name}` : `${parent.path}/${name}`,
      mimeType,
      content,
      size: content.length,
      createdAt: options.createdAt ?? now,
      modifiedAt: options.modifiedAt ?? now,
      trashed: false,
      favorite: options.favorite ?? false,
      tags: options.tags ?? [],
      system: options.system,
      hidden: options.hidden,
    };
    files.push(node);
    return node;
  };

  const usersFolder = makeFolder('Users', rootId, { system: true });
  const userFolder = makeFolder('user', usersFolder.id, { system: true });
  makeFolder('Applications', rootId, { system: true });
  makeFolder('System', rootId, { system: true, hidden: true });
  makeFolder('Library', rootId, { system: true, hidden: true });

  const desktop = makeFolder('Desktop', userFolder.id, { favorite: true });
  makeFolder('Documents', userFolder.id, { favorite: true });
  makeFolder('Downloads', userFolder.id, { favorite: true });
  makeFolder('Movies', userFolder.id, { favorite: true });
  makeFolder('Music', userFolder.id, { favorite: true });
  makeFolder('Pictures', userFolder.id, { favorite: true });
  makeFolder('Public', userFolder.id);

  makeFile('Welcome.rtf', desktop.id, 'Welcome to macOS Sequoia!', 'application/rtf', {
    favorite: true,
  });

  const documents = folders.find((f) => f.name === 'Documents' && f.parentId === userFolder.id)!;
  makeFile(
    'Project Notes.txt',
    documents.id,
    `Quarterly Planning

Goals:
- Ship Phase 1
- Build Finder with full file system
- Add Spotlight and Launchpad
- Polish everything to feel like real macOS

Team notes:
- Design is on track
- Engineering needs review
- QA starts next week`,
    'text/plain',
    { favorite: true }
  );
  makeFile(
    'Resume.rtf',
    documents.id,
    'John Doe\nSenior Software Engineer\n\nExperience: 10+ years',
    'application/rtf'
  );
  makeFile(
    'Recipe.md',
    documents.id,
    `# Chocolate Chip Cookies

## Ingredients
- 2 1/4 cups flour
- 1 cup butter
- 3/4 cup sugar
- 2 eggs
- 1 tsp vanilla
- 1 tsp baking soda
- 1/2 tsp salt
- 2 cups chocolate chips

## Instructions
1. Preheat oven to 375°F
2. Mix dry ingredients
3. Cream butter and sugar
4. Add eggs and vanilla
5. Combine wet and dry
6. Fold in chocolate chips
7. Bake 9-11 minutes`,
    'text/markdown'
  );
  makeFile('Budget.csv', documents.id, 'Item,Amount\nRent,2000\nFood,500\nSavings,1000', 'text/csv');

  const downloads = folders.find((f) => f.name === 'Downloads' && f.parentId === userFolder.id)!;
  makeFile('macOS-15.dmg', downloads.id, '', 'application/x-apple-diskimage', { hidden: true });
  makeFile('report.pdf', downloads.id, 'Annual Report 2026', 'application/pdf');

  const pictures = folders.find((f) => f.name === 'Pictures' && f.parentId === userFolder.id)!;
  const photosFolder = makeFolder('Photos Library', pictures.id, { favorite: true });
  const sampleFolder = makeFolder('Sample', photosFolder.id);
  makeFile('IMG_0001.heic', sampleFolder.id, '', 'image/heic');
  makeFile('IMG_0002.heic', sampleFolder.id, '', 'image/heic');
  makeFile('IMG_0003.heic', sampleFolder.id, '', 'image/heic');

  const music = folders.find((f) => f.name === 'Music' && f.parentId === userFolder.id)!;
  makeFolder('GarageBand', music.id);
  makeFolder('iTunes', music.id);
  makeFile('song.mp3', music.id, '', 'audio/mpeg');

  return [...folders, ...files];
};

let cache: Map<string, FileNode> | null = null;
const subscribers = new Set<() => void>();

const notifyChange = () => {
  subscribers.forEach((cb) => cb());
};

const refreshCache = async () => {
  const t = await tx('readonly', [STORE_NODES]);
  const store = t.objectStore(STORE_NODES);
  const nodes = await promisifyRequest(store.getAll());
  const map = new Map<string, FileNode>();
  nodes.forEach((n: FileNode) => map.set(n.id, n));
  cache = map;
  return map;
};

const saveNode = async (node: FileNode) => {
  const t = await tx('readwrite', [STORE_NODES]);
  const store = t.objectStore(STORE_NODES);
  await promisifyRequest(store.put(node));
  if (cache) cache.set(node.id, node);
  notifyChange();
};

export const FileSystem = {
  subscribe(cb: () => void) {
    subscribers.add(cb);
    return () => {
      subscribers.delete(cb);
    };
  },

  async init() {
    const t = await tx('readwrite', [STORE_META]);
    const store = t.objectStore(STORE_META);
    const seeded = await promisifyRequest(store.get(SEED_KEY));
    if (!seeded) {
      const data = seedData();
      const t2 = await tx('readwrite', [STORE_NODES, STORE_META, STORE_TAGS]);
      const nodeStore = t2.objectStore(STORE_NODES);
      const metaStore = t2.objectStore(STORE_META);
      const tagStore = t2.objectStore(STORE_TAGS);
      for (const node of data) {
        await promisifyRequest(nodeStore.put(node));
      }
      for (const tag of DEFAULT_TAGS) {
        await promisifyRequest(tagStore.put(tag));
      }
      await promisifyRequest(metaStore.put({ key: SEED_KEY, value: true }));
    }
    await refreshCache();
  },

  async getAll(): Promise<FileNode[]> {
    if (!cache) await refreshCache();
    return Array.from(cache?.values() ?? []);
  },

  async getById(nodeId: string): Promise<FileNode | null> {
    if (!cache) await refreshCache();
    return cache?.get(nodeId) ?? null;
  },

  async getChildren(parentId: string | null): Promise<FileNode[]> {
    if (!cache) await refreshCache();
    return Array.from(cache?.values() ?? []).filter(
      (n) => n.parentId === parentId && !n.trashed
    );
  },

  async getByPath(path: string): Promise<FileNode | null> {
    if (!cache) await refreshCache();
    const normalized = path.replace(/\/+$/, '') || '/';
    return Array.from(cache?.values() ?? []).find((n) => n.path === normalized) ?? null;
  },

  async createFolder(parentId: string, name: string): Promise<FileNode> {
    const parent = await this.getById(parentId);
    if (!parent) throw new Error('Parent not found');
    const existing = (await this.getChildren(parentId)).find(
      (n) => n.name === name && !n.trashed
    );
    if (existing) return existing;
    const node: FileNode = {
      id: id('dir'),
      parentId,
      name,
      type: 'folder',
      path: parent.path === '/' ? `/${name}` : `${parent.path}/${name}`,
      size: 0,
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      trashed: false,
      favorite: false,
      tags: [],
    };
    await saveNode(node);
    return node;
  },

  async createFile(
    parentId: string,
    name: string,
    content: string = '',
    mimeType: string = 'text/plain',
    options: Partial<FileNode> = {}
  ): Promise<FileNode> {
    const parent = await this.getById(parentId);
    if (!parent) throw new Error('Parent not found');
    const node: FileNode = {
      id: id('file'),
      parentId,
      name,
      type: 'file',
      path: parent.path === '/' ? `/${name}` : `${parent.path}/${name}`,
      mimeType,
      content,
      size: content.length,
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      trashed: false,
      favorite: false,
      tags: [],
      ...options,
    };
    await saveNode(node);
    return node;
  },

  async rename(nodeId: string, newName: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node || node.readonly || node.system) return;
    const pathParts = node.path.split('/');
    pathParts[pathParts.length - 1] = newName;
    const newPath = pathParts.join('/');
    const updated = { ...node, name: newName, path: newPath, modifiedAt: Date.now() };
    await saveNode(updated);
    await this.refreshChildrenPaths(nodeId, newPath);
  },

  async refreshChildrenPaths(parentId: string, parentPath: string) {
    const children = await this.getChildren(parentId);
    for (const child of children) {
      const newPath = `${parentPath}/${child.name}`;
      await saveNode({ ...child, path: newPath });
      if (child.type === 'folder') {
        await this.refreshChildrenPaths(child.id, newPath);
      }
    }
  },

  async trash(nodeId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node || node.system) return;
    await saveNode({ ...node, trashed: true, modifiedAt: Date.now() });
  },

  async restore(nodeId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node) return;
    await saveNode({ ...node, trashed: false, modifiedAt: Date.now() });
  },

  async delete(nodeId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node || node.system) return;
    if (node.type === 'folder') {
      const children = await this.getChildren(nodeId);
      for (const child of children) {
        await this.delete(child.id);
      }
    }
    const t = await tx('readwrite', [STORE_NODES]);
    const store = t.objectStore(STORE_NODES);
    await promisifyRequest(store.delete(nodeId));
    cache?.delete(nodeId);
    notifyChange();
  },

  async emptyTrash() {
    const all = await this.getAll();
    for (const node of all) {
      if (node.trashed) await this.delete(node.id);
    }
  },

  async move(nodeId: string, newParentId: string): Promise<void> {
    const node = await this.getById(nodeId);
    const parent = await this.getById(newParentId);
    if (!node || !parent || node.readonly || node.system) return;
    const path = parent.path === '/' ? `/${node.name}` : `${parent.path}/${node.name}`;
    await saveNode({ ...node, parentId: newParentId, path, modifiedAt: Date.now() });
    if (node.type === 'folder') {
      await this.refreshChildrenPaths(nodeId, path);
    }
  },

  async setContent(nodeId: string, content: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node) return;
    await saveNode({
      ...node,
      content,
      size: content.length,
      modifiedAt: Date.now(),
    });
  },

  async toggleFavorite(nodeId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node) return;
    await saveNode({ ...node, favorite: !node.favorite });
  },

  async addTag(nodeId: string, tagId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node) return;
    if (node.tags.includes(tagId)) return;
    await saveNode({ ...node, tags: [...node.tags, tagId] });
  },

  async removeTag(nodeId: string, tagId: string): Promise<void> {
    const node = await this.getById(nodeId);
    if (!node) return;
    await saveNode({ ...node, tags: node.tags.filter((t) => t !== tagId) });
  },

  async getAllTags(): Promise<Tag[]> {
    return DEFAULT_TAGS;
  },

  async search(query: string): Promise<FileNode[]> {
    if (!cache) await refreshCache();
    const q = query.toLowerCase();
    return Array.from(cache?.values() ?? []).filter(
      (n) => !n.trashed && (n.name.toLowerCase().includes(q) || (n.content?.toLowerCase().includes(q) ?? false))
    );
  },

  async refresh() {
    await refreshCache();
    notifyChange();
  },
};

let clipboard: ClipboardItem | null = null;

export const Clipboard = {
  get: (): ClipboardItem | null => clipboard,
  set: (item: ClipboardItem) => {
    clipboard = item;
  },
  clear: () => {
    clipboard = null;
  },
};

export const useFileSystem = () => {
  const [, forceUpdate] = useState(0);
  useEffect(() => {
    return FileSystem.subscribe(() => forceUpdate((n) => n + 1));
  }, []);
  return FileSystem;
};

export const getFileIcon = (node: FileNode): string => {
  if (node.type === 'folder') {
    if (node.trashed) return 'trash-full';
    if (node.favorite) return 'folder-favorite';
    return 'folder';
  }
  if (node.type === 'application') return 'app';
  const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    txt: 'text',
    md: 'markdown',
    rtf: 'document',
    pdf: 'pdf',
    doc: 'document',
    docx: 'document',
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
    gif: 'image',
    heic: 'image',
    webp: 'image',
    svg: 'image',
    mp3: 'audio',
    wav: 'audio',
    m4a: 'audio',
    flac: 'audio',
    mp4: 'video',
    mov: 'video',
    m4v: 'video',
    webm: 'video',
    zip: 'archive',
    rar: 'archive',
    '7z': 'archive',
    tar: 'archive',
    gz: 'archive',
    dmg: 'disk',
    iso: 'disk',
    pkg: 'package',
    csv: 'spreadsheet',
    xls: 'spreadsheet',
    xlsx: 'spreadsheet',
    js: 'code',
    ts: 'code',
    jsx: 'code',
    tsx: 'code',
    json: 'code',
    html: 'code',
    css: 'code',
    py: 'code',
  };
  return map[ext] ?? 'file';
};

export const getFileColor = (node: FileNode): string => {
  if (node.type === 'folder') {
    if (node.trashed) return '#8E8E93';
    if (node.favorite) return '#FF9500';
    return '#5AC8FA';
  }
  const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    txt: '#8E8E93',
    md: '#007AFF',
    rtf: '#1D1D1F',
    pdf: '#FF3B30',
    doc: '#1D1D1F',
    docx: '#1D1D1F',
    png: '#34C759',
    jpg: '#34C759',
    jpeg: '#34C759',
    gif: '#FF9500',
    heic: '#34C759',
    webp: '#34C759',
    svg: '#FF9500',
    mp3: '#FF2D55',
    wav: '#FF2D55',
    m4a: '#FF2D55',
    flac: '#FF2D55',
    mp4: '#AF52DE',
    mov: '#AF52DE',
    m4v: '#AF52DE',
    zip: '#8E8E93',
    dmg: '#8E8E93',
    pkg: '#8E8E93',
    csv: '#34C759',
    js: '#FFCC00',
    ts: '#007AFF',
    json: '#34C759',
  };
  return map[ext] ?? '#8E8E93';
};
