import { useState, useEffect, useRef } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'system';
  content: string;
  prompt?: string;
}

const Terminal: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'system', content: 'Last login: ' + new Date().toLocaleString() + ' on ttys000' },
    { type: 'system', content: 'Welcome to macOS Sequoia Terminal' },
    { type: 'system', content: '' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [cwd, setCwd] = useState('~');
  const [user, setUser] = useState('user');
  const [host, setHost] = useState('macbook-pro');
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const print = (line: TerminalLine) => {
    setLines((prev) => [...prev, line]);
  };

  const resolvePath = (path: string): string => {
    if (path.startsWith('/')) return path;
    if (path.startsWith('~')) return '/Users/user' + path.slice(1);
    if (path === '..') {
      const parts = cwd.split('/').filter(Boolean);
      parts.pop();
      return '/' + parts.join('/');
    }
    if (path === '.') return cwd;
    return cwd === '/' ? '/' + path : cwd + '/' + path;
  };

  const fileSystem = {
    '/': { type: 'dir', children: ['Users', 'Applications', 'System', 'Library'] },
    '/Users': { type: 'dir', children: ['user'] },
    '/Users/user': { type: 'dir', children: ['Desktop', 'Documents', 'Downloads', 'Movies', 'Music', 'Pictures', 'Public', '.zshrc', '.bash_history'] },
    '/Users/user/Desktop': { type: 'dir', children: ['Welcome.rtf'] },
    '/Users/user/Documents': { type: 'dir', children: ['Project Notes.txt', 'Resume.rtf', 'Recipe.md', 'Budget.csv'] },
    '/Users/user/Downloads': { type: 'dir', children: ['macOS-15.dmg', 'report.pdf'] },
    '/Users/user/Pictures': { type: 'dir', children: ['Photos Library'] },
    '/Users/user/Music': { type: 'dir', children: ['GarageBand', 'iTunes', 'song.mp3'] },
    '/Applications': { type: 'dir', children: [] },
    '/System': { type: 'dir', children: [] },
    '/Library': { type: 'dir', children: [] },
  };

  const commands: Record<string, (args: string[]) => void> = {
    help: () => {
      print({ type: 'output', content: 'Available commands:' });
      print({ type: 'output', content: '  help, ls, cd, pwd, cat, echo, clear, whoami, date, uname, mkdir, touch, rm, mv, cp, history, exit, neofetch, open, who, uptime, ps, top' });
    },
    pwd: () => {
      print({ type: 'output', content: cwd });
    },
    whoami: () => {
      print({ type: 'output', content: user });
    },
    ls: (args) => {
      const target = args[0] ? resolvePath(args[0]) : cwd;
      const dir = fileSystem[target as keyof typeof fileSystem];
      if (!dir || dir.type !== 'dir') {
        print({ type: 'error', content: `ls: ${target}: No such file or directory` });
        return;
      }
      if (dir.children.length === 0) {
        print({ type: 'output', content: '' });
      } else {
        print({ type: 'output', content: dir.children.join('   ') });
      }
    },
    cd: (args) => {
      const target = args[0] ? resolvePath(args[0]) : '/Users/user';
      const dir = fileSystem[target as keyof typeof fileSystem];
      if (!dir) {
        print({ type: 'error', content: `cd: no such file or directory: ${args[0]}` });
        return;
      }
      if (dir.type !== 'dir') {
        print({ type: 'error', content: `cd: not a directory: ${args[0]}` });
        return;
      }
      setCwd(target === '/Users/user' ? '~' : target.replace('/Users/user', '~'));
    },
    cat: (args) => {
      if (args.length === 0) {
        print({ type: 'error', content: 'cat: missing file operand' });
        return;
      }
      const path = resolvePath(args[0]);
      const fileContents: Record<string, string> = {
        '~/Documents/Project Notes.txt': 'Quarterly Planning\n\nGoals:\n- Ship Phase 1\n- Build Finder with full file system',
        '~/Documents/Resume.rtf': 'John Doe\nSenior Software Engineer',
        '~/Documents/Recipe.md': '# Chocolate Chip Cookies\n\nIngredients:\n- 2 1/4 cups flour\n- 1 cup butter',
        '~/Desktop/Welcome.rtf': 'Welcome to macOS Sequoia!',
      };
      const content = fileContents[path];
      if (content) {
        print({ type: 'output', content });
      } else {
        print({ type: 'error', content: `cat: ${args[0]}: No such file or directory` });
      }
    },
    echo: (args) => {
      print({ type: 'output', content: args.join(' ') });
    },
    clear: () => setLines([]),
    date: () => print({ type: 'output', content: new Date().toString() }),
    uname: (args) => {
      if (args.includes('-a')) {
        print({ type: 'output', content: 'Darwin MacBook-Pro.local 24.0.0 Darwin Kernel Version 24.0.0 macOS Sequoia x86_64' });
      } else {
        print({ type: 'output', content: 'Darwin' });
      }
    },
    mkdir: (args) => {
      if (args.length === 0) {
        print({ type: 'error', content: 'mkdir: missing operand' });
        return;
      }
      print({ type: 'output', content: '' });
    },
    touch: (args) => {
      if (args.length === 0) {
        print({ type: 'error', content: 'touch: missing file operand' });
        return;
      }
      print({ type: 'output', content: '' });
    },
    rm: (args) => {
      if (args.length === 0) {
        print({ type: 'error', content: 'rm: missing operand' });
        return;
      }
      print({ type: 'output', content: '' });
    },
    mv: () => print({ type: 'output', content: '' }),
    cp: () => print({ type: 'output', content: '' }),
    history: () => {
      history.forEach((h, i) => print({ type: 'output', content: `${i + 1}  ${h}` }));
    },
    who: () => print({ type: 'output', content: `${user}   console   ${new Date().toLocaleString()}` }),
    uptime: () => {
      const start = Date.now() - 1000 * 60 * 23;
      const upMin = Math.floor((Date.now() - start) / 60000);
      print({ type: 'output', content: `${new Date().toLocaleTimeString()}  up ${upMin} mins, 1 user, load averages: 1.21 1.45 1.78` });
    },
    ps: () => {
      print({ type: 'output', content: '  PID TTY           TIME CMD' });
      print({ type: 'output', content: '  501 ??         0:01.42 /usr/bin/loginwindow' });
      print({ type: 'output', content: '  502 ??         0:05.12 /System/Library/CoreServices/Dock.app' });
      print({ type: 'output', content: '  503 ??         0:00.85 /Applications/Safari.app' });
    },
    top: () => {
      print({ type: 'output', content: 'Processes: 245 total, 2 running, 243 sleeping' });
      print({ type: 'output', content: 'CPU usage: 12.5%  Memory: 8.2GB / 16GB' });
      print({ type: 'output', content: '' });
      print({ type: 'output', content: 'PID    COMMAND       %CPU  %MEM' });
      print({ type: 'output', content: '501    WindowServer  8.2   1.5' });
      print({ type: 'output', content: '502    Dock          1.1   0.8' });
    },
    exit: () => print({ type: 'system', content: 'logout' }),
    neofetch: () => {
      print({ type: 'output', content: '                    \'c.          ' });
      print({ type: 'output', content: '                 ,xNMM.          ' });
      print({ type: 'output', content: '               .OMMMMo           ' });
      print({ type: 'output', content: '               OMMM0,            ' });
      print({ type: 'output', content: '     .;loddo:\' loolloddol;.     ' });
      print({ type: 'output', content: '   cKMMMMMMMMMMNWMMMMMMMMMM0:    ' });
      print({ type: 'output', content: '' });
      print({ type: 'output', content: `${user}@${host}` });
      print({ type: 'output', content: '--------------------' });
      print({ type: 'output', content: 'OS: macOS Sequoia 15.0' });
      print({ type: 'output', content: 'Host: MacBook Pro' });
      print({ type: 'output', content: 'Kernel: Darwin 24.0.0' });
      print({ type: 'output', content: 'Shell: zsh 5.9' });
      print({ type: 'output', content: 'CPU: Apple M-Web' });
      print({ type: 'output', content: 'Memory: 8192MiB / 16384MiB' });
    },
    open: (args) => {
      if (args.length === 0) {
        print({ type: 'error', content: 'open: missing argument' });
        return;
      }
      print({ type: 'output', content: `Opening ${args[0]}...` });
    },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const cmd = input.trim();
    const [name, ...args] = cmd.split(/\s+/);
    print({ type: 'input', content: cmd, prompt: `${user}@${host} ${cwd} %` });
    setHistory([...history, cmd]);
    setHistoryIndex(-1);
    if (commands[name]) {
      try {
        commands[name](args);
      } catch (e) {
        print({ type: 'error', content: `Error: ${(e as Error).message}` });
      }
    } else {
      print({ type: 'error', content: `zsh: command not found: ${name}` });
    }
    setInput('');
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const newIndex = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setInput(history[newIndex]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < 0) return;
      const newIndex = historyIndex + 1;
      if (newIndex >= history.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div
      className={cn(
        'w-full h-full p-3 font-mono text-[12px] overflow-y-auto cursor-text',
        theme === 'dark' ? 'bg-black text-white' : 'bg-white text-gray-900'
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {lines.map((line, i) => (
        <div key={i} className="leading-5">
          {line.prompt && <span className="text-green-400">{line.prompt} </span>}
          {line.type === 'input' ? (
            <span>{line.content}</span>
          ) : line.type === 'error' ? (
            <span className="text-red-400">{line.content}</span>
          ) : line.type === 'system' ? (
            <span className="opacity-70">{line.content}</span>
          ) : (
            <span>{line.content}</span>
          )}
        </div>
      ))}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 leading-5">
        <span className="text-green-400">{user}@{host} {cwd} %</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          autoFocus
          className="flex-1 bg-transparent outline-none"
        />
      </form>
      <div ref={bottomRef} />
    </div>
  );
};

export { Terminal };
