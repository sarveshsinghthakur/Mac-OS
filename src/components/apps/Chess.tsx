import { useState, useEffect, useCallback } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

type Piece = '♔' | '♕' | '♖' | '♗' | '♘' | '♙' | '♚' | '♛' | '♜' | '♝' | '♞' | '♟' | null;
type Color = 'white' | 'black';
type Square = { piece: Piece; color: Color };

const INITIAL_BOARD: Square[][] = [
  [
    { piece: '♜', color: 'black' }, { piece: '♞', color: 'black' }, { piece: '♝', color: 'black' }, { piece: '♛', color: 'black' },
    { piece: '♚', color: 'black' }, { piece: '♝', color: 'black' }, { piece: '♞', color: 'black' }, { piece: '♜', color: 'black' },
  ],
  [
    { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' },
    { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' }, { piece: '♟', color: 'black' },
  ],
  Array(8).fill(null).map(() => ({ piece: null, color: 'white' })) as Square[],
  Array(8).fill(null).map(() => ({ piece: null, color: 'white' })) as Square[],
  Array(8).fill(null).map(() => ({ piece: null, color: 'white' })) as Square[],
  Array(8).fill(null).map(() => ({ piece: null, color: 'white' })) as Square[],
  [
    { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' },
    { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' }, { piece: '♙', color: 'white' },
  ],
  [
    { piece: '♖', color: 'white' }, { piece: '♘', color: 'white' }, { piece: '♗', color: 'white' }, { piece: '♕', color: 'white' },
    { piece: '♔', color: 'white' }, { piece: '♗', color: 'white' }, { piece: '♘', color: 'white' }, { piece: '♖', color: 'white' },
  ],
];

const isValidPawnMove = (from: [number, number], to: [number, number], piece: Piece, color: Color, board: Square[][]): boolean => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const direction = color === 'white' ? -1 : 1;
  const startRow = color === 'white' ? 6 : 1;
  const target = board[to[0]][to[1]];

  if (dy === 0 && !target.piece) {
    if (dx === direction) return true;
    if (dx === 2 * direction && from[0] === startRow && !board[from[0] + direction][from[1]].piece) return true;
  }
  if (Math.abs(dy) === 1 && dx === direction && target.piece && target.color !== color) return true;
  return false;
};

const isValidRookMove = (from: [number, number], to: [number, number], board: Square[][]): boolean => {
  if (from[0] !== to[0] && from[1] !== to[1]) return false;
  const dx = Math.sign(to[0] - from[0]);
  const dy = Math.sign(to[1] - from[1]);
  let x = from[0] + dx;
  let y = from[1] + dy;
  while (x !== to[0] || y !== to[1]) {
    if (board[x][y].piece) return false;
    x += dx;
    y += dy;
  }
  return true;
};

const isValidKnightMove = (from: [number, number], to: [number, number]): boolean => {
  const dx = Math.abs(to[0] - from[0]);
  const dy = Math.abs(to[1] - from[1]);
  return (dx === 2 && dy === 1) || (dx === 1 && dy === 2);
};

const isValidBishopMove = (from: [number, number], to: [number, number], board: Square[][]): boolean => {
  if (Math.abs(to[0] - from[0]) !== Math.abs(to[1] - from[1])) return false;
  const dx = Math.sign(to[0] - from[0]);
  const dy = Math.sign(to[1] - from[1]);
  let x = from[0] + dx;
  let y = from[1] + dy;
  while (x !== to[0] || y !== to[1]) {
    if (board[x][y].piece) return false;
    x += dx;
    y += dy;
  }
  return true;
};

const isValidQueenMove = (from: [number, number], to: [number, number], board: Square[][]): boolean => {
  return isValidRookMove(from, to, board) || isValidBishopMove(from, to, board);
};

const isValidKingMove = (from: [number, number], to: [number, number]): boolean => {
  return Math.abs(to[0] - from[0]) <= 1 && Math.abs(to[1] - from[1]) <= 1;
};

const isValidMove = (from: [number, number], to: [number, number], piece: Piece, color: Color, board: Square[][]): boolean => {
  if (from[0] === to[0] && from[1] === to[1]) return false;
  const target = board[to[0]][to[1]];
  if (target.piece && target.color === color) return false;

  switch (piece) {
    case '♙': case '♟': return isValidPawnMove(from, to, piece, color, board);
    case '♖': case '♜': return isValidRookMove(from, to, board);
    case '♘': case '♞': return isValidKnightMove(from, to);
    case '♗': case '♝': return isValidBishopMove(from, to, board);
    case '♕': case '♛': return isValidQueenMove(from, to, board);
    case '♔': case '♚': return isValidKingMove(from, to);
    default: return false;
  }
};

const Chess: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [board, setBoard] = useState<Square[][]>(INITIAL_BOARD.map((row) => row.map((s) => ({ ...s }))));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<[number, number][]>([]);
  const [turn, setTurn] = useState<Color>('white');
  const [moves, setMoves] = useState<string[]>([]);
  const [capturedWhite, setCapturedWhite] = useState<Piece[]>([]);
  const [capturedBlack, setCapturedBlack] = useState<Piece[]>([]);
  const [vsAI, setVsAI] = useState(true);

  const handleClick = (r: number, c: number) => {
    const square = board[r][c];

    if (selected) {
      const isMove = validMoves.some(([mr, mc]) => mr === r && mc === c);
      if (isMove) {
        makeMove(selected, [r, c]);
        return;
      }
      if (square.piece && square.color === turn) {
        selectSquare(r, c);
        return;
      }
      setSelected(null);
      setValidMoves([]);
    } else if (square.piece && square.color === turn) {
      selectSquare(r, c);
    }
  };

  const selectSquare = (r: number, c: number) => {
    setSelected([r, c]);
    const moves: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        if (isValidMove([r, c], [i, j], board[r][c].piece!, board[r][c].color, board)) {
          moves.push([i, j]);
        }
      }
    }
    setValidMoves(moves);
  };

  const makeMove = (from: [number, number], to: [number, number]) => {
    const newBoard = board.map((row) => row.map((s) => ({ ...s })));
    const piece = newBoard[from[0]][from[1]].piece;
    const color = newBoard[from[0]][from[1]].color;
    const captured = newBoard[to[0]][to[1]].piece;
    newBoard[to[0]][to[1]] = { piece, color };
    newBoard[from[0]][from[1]] = { piece: null, color: 'white' };

    if (captured) {
      if (color === 'white') setCapturedBlack((c) => [...c, captured]);
      else setCapturedWhite((c) => [...c, captured]);
    }

    const pieceNames: Record<string, string> = { '♙': 'P', '♟': 'p', '♖': 'R', '♜': 'r', '♘': 'N', '♞': 'n', '♗': 'B', '♝': 'b', '♕': 'Q', '♛': 'q', '♔': 'K', '♚': 'k' };
    const moveStr = `${pieceNames[piece!] ?? ''}${String.fromCharCode(97 + from[1])}${8 - from[0]}→${String.fromCharCode(97 + to[1])}${8 - to[0]}`;
    setMoves((m) => [...m, moveStr]);

    setBoard(newBoard);
    setSelected(null);
    setValidMoves([]);
    setTurn(turn === 'white' ? 'black' : 'white');
  };

  useEffect(() => {
    if (turn === 'black' && vsAI) {
      const t = setTimeout(() => {
        const allMoves: { from: [number, number]; to: [number, number] }[] = [];
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if (board[r][c].piece && board[r][c].color === 'black') {
              for (let nr = 0; nr < 8; nr++) {
                for (let nc = 0; nc < 8; nc++) {
                  if (isValidMove([r, c], [nr, nc], board[r][c].piece!, 'black', board)) {
                    allMoves.push({ from: [r, c], to: [nr, nc] });
                  }
                }
              }
            }
          }
        }
        if (allMoves.length > 0) {
          const move = allMoves[Math.floor(Math.random() * allMoves.length)];
          makeMove(move.from, move.to);
        }
      }, 800);
      return () => clearTimeout(t);
    }
  }, [turn, vsAI, board]);

  const reset = () => {
    setBoard(INITIAL_BOARD.map((row) => row.map((s) => ({ ...s }))));
    setSelected(null);
    setValidMoves([]);
    setTurn('white');
    setMoves([]);
    setCapturedWhite([]);
    setCapturedBlack([]);
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-48 flex-shrink-0 border-r p-3', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <h2 className="text-xs font-semibold uppercase opacity-60 mb-2">Captured</h2>
        <div className="mb-3">
          <div className="text-[10px] opacity-60 mb-1">By White</div>
          <div className="flex flex-wrap gap-0.5 text-xl leading-none">
            {capturedBlack.map((p, i) => <span key={i}>{p}</span>)}
            {capturedBlack.length === 0 && <span className="text-xs opacity-30">—</span>}
          </div>
        </div>
        <div className="mb-3">
          <div className="text-[10px] opacity-60 mb-1">By Black</div>
          <div className="flex flex-wrap gap-0.5 text-xl leading-none">
            {capturedWhite.map((p, i) => <span key={i}>{p}</span>)}
            {capturedWhite.length === 0 && <span className="text-xs opacity-30">—</span>}
          </div>
        </div>

        <h2 className="text-xs font-semibold uppercase opacity-60 mb-2 mt-4">Moves</h2>
        <div className={cn('text-[10px] font-mono max-h-40 overflow-y-auto p-2 rounded', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
          {moves.map((m, i) => (
            <div key={i} className={i % 2 === 0 ? 'opacity-90' : 'opacity-50'}>
              {i % 2 === 0 && `${Math.floor(i / 2) + 1}.`} {m}
            </div>
          ))}
          {moves.length === 0 && <div className="opacity-30">No moves yet</div>}
        </div>

        <div className="mt-4 space-y-2">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={vsAI} onChange={(e) => setVsAI(e.target.checked)} className="rounded" />
            Play vs AI
          </label>
          <button
            onClick={reset}
            className={cn('w-full py-1.5 text-xs rounded transition-colors', theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/5 hover:bg-black/10')}
          >
            New Game
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div>
          <div className="mb-2 text-sm font-semibold flex items-center gap-2">
            {turn === 'white' ? 'White' : 'Black'} to move
            <span className={cn('w-2 h-2 rounded-full', turn === 'white' ? 'bg-white border border-gray-400' : 'bg-black')} />
          </div>
          <div className="grid grid-cols-8 border-2 border-amber-900/50 shadow-2xl" style={{ width: 480, height: 480 }}>
            {board.map((row, r) =>
              row.map((square, c) => {
                const isLight = (r + c) % 2 === 0;
                const isSelected = selected?.[0] === r && selected?.[1] === c;
                const isValid = validMoves.some(([mr, mc]) => mr === r && mc === c);
                const isCapture = isValid && square.piece;
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleClick(r, c)}
                    className={cn(
                      'relative flex items-center justify-center text-4xl font-bold transition-colors',
                      isLight ? 'bg-[#f0d9b5]' : 'bg-[#b58863]',
                      isSelected && (isLight ? '!bg-yellow-300' : '!bg-yellow-700')
                    )}
                    style={{ width: 60, height: 60 }}
                  >
                    {isValid && !isCapture && (
                      <div className="absolute w-3 h-3 rounded-full bg-black/30" />
                    )}
                    {isCapture && (
                      <div className="absolute inset-1 rounded-full border-4 border-red-500/70" />
                    )}
                    {square.piece && (
                      <span
                        className={cn(
                          'select-none',
                          square.color === 'white' ? 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]' : 'text-black'
                        )}
                        style={{
                          textShadow: square.color === 'white' ? '0 0 2px black, 0 0 2px black' : '0 0 1px white',
                        }}
                      >
                        {square.piece}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          <div className="grid grid-cols-8 mt-1 text-[8px] opacity-50" style={{ width: 480 }}>
            {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((l) => (
              <div key={l} className="text-center" style={{ width: 60 }}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export { Chess };
