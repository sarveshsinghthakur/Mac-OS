import { useState, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

type Op = '+' | '−' | '×' | '÷' | null;

const Calculator: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [memory, setMemory] = useState(0);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOp(null);
    setWaitingForOperand(false);
  };

  const clearEntry = () => {
    setDisplay('0');
  };

  const backspace = () => {
    if (display.length === 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const toggleSign = () => {
    if (display !== '0') {
      setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
    }
  };

  const percent = () => {
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  };

  const calculate = (a: number, b: number, op: Op): number => {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b !== 0 ? a / b : NaN;
      default: return b;
    }
  };

  const performOp = (nextOp: Op) => {
    const value = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(value);
    } else if (op) {
      const result = calculate(previousValue, value, op);
      const formatted = formatResult(result);
      setDisplay(formatted);
      setPreviousValue(parseFloat(formatted));
    }

    setWaitingForOperand(true);
    setOp(nextOp);
  };

  const equals = () => {
    const value = parseFloat(display);
    if (op && previousValue !== null) {
      const result = calculate(previousValue, value, op);
      const formatted = formatResult(result);
      setDisplay(formatted);
      setPreviousValue(null);
      setOp(null);
      setWaitingForOperand(true);
    }
  };

  const formatResult = (n: number): string => {
    if (isNaN(n) || !isFinite(n)) return 'Error';
    const str = n.toString();
    if (str.length > 12) {
      if (Math.abs(n) > 1e12 || (Math.abs(n) < 1e-6 && n !== 0)) {
        return n.toExponential(6);
      }
      return parseFloat(n.toPrecision(10)).toString();
    }
    return str;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
      else if (e.key === '.') inputDot();
      else if (e.key === '+') performOp('+');
      else if (e.key === '-') performOp('−');
      else if (e.key === '*') performOp('×');
      else if (e.key === '/') performOp('÷');
      else if (e.key === 'Enter' || e.key === '=') equals();
      else if (e.key === 'Escape') clearAll();
      else if (e.key === 'Backspace') backspace();
      else if (e.key === '%') percent();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const buttonBase = 'h-12 rounded-full text-lg font-medium transition-all active:scale-95';
  const numBtn = theme === 'dark' ? 'bg-[#505050] hover:bg-[#606060] text-white' : 'bg-[#D5D5D5] hover:bg-[#C5C5C5] text-black';
  const opBtn = theme === 'dark' ? 'bg-[#FF9500] hover:bg-[#FFA500] text-white' : 'bg-[#FF9500] hover:bg-[#FFA500] text-white';
  const funcBtn = theme === 'dark' ? 'bg-[#A5A5A5] hover:bg-[#B5B5B5] text-black' : 'bg-[#E5E5E5] hover:bg-[#D5D5D5] text-black';

  const isOpActive = (target: Op) => op === target && waitingForOperand;

  return (
    <div
      className={cn(
        'w-full h-full flex flex-col p-3 select-none',
        theme === 'dark' ? 'bg-black' : 'bg-gray-100'
      )}
    >
      <div
        className={cn(
          'flex-1 flex items-end justify-end px-3 pb-2 font-extralight tracking-tight overflow-hidden',
          theme === 'dark' ? 'text-white' : 'text-black'
        )}
        style={{ fontSize: display.length > 9 ? '2.5rem' : '3.5rem' }}
      >
        {display}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <button onClick={clearAll} className={`${buttonBase} ${funcBtn}`}>AC</button>
        <button onClick={toggleSign} className={`${buttonBase} ${funcBtn}`}>±</button>
        <button onClick={percent} className={`${buttonBase} ${funcBtn}`}>%</button>
        <button
          onClick={() => performOp('÷')}
          className={cn(buttonBase, opBtn, isOpActive('÷') && 'bg-white text-orange-500')}
        >÷</button>

        <button onClick={() => inputDigit('7')} className={`${buttonBase} ${numBtn}`}>7</button>
        <button onClick={() => inputDigit('8')} className={`${buttonBase} ${numBtn}`}>8</button>
        <button onClick={() => inputDigit('9')} className={`${buttonBase} ${numBtn}`}>9</button>
        <button
          onClick={() => performOp('×')}
          className={cn(buttonBase, opBtn, isOpActive('×') && 'bg-white text-orange-500')}
        >×</button>

        <button onClick={() => inputDigit('4')} className={`${buttonBase} ${numBtn}`}>4</button>
        <button onClick={() => inputDigit('5')} className={`${buttonBase} ${numBtn}`}>5</button>
        <button onClick={() => inputDigit('6')} className={`${buttonBase} ${numBtn}`}>6</button>
        <button
          onClick={() => performOp('−')}
          className={cn(buttonBase, opBtn, isOpActive('−') && 'bg-white text-orange-500')}
        >−</button>

        <button onClick={() => inputDigit('1')} className={`${buttonBase} ${numBtn}`}>1</button>
        <button onClick={() => inputDigit('2')} className={`${buttonBase} ${numBtn}`}>2</button>
        <button onClick={() => inputDigit('3')} className={`${buttonBase} ${numBtn}`}>3</button>
        <button
          onClick={() => performOp('+')}
          className={cn(buttonBase, opBtn, isOpActive('+') && 'bg-white text-orange-500')}
        >+</button>

        <button
          onClick={() => inputDigit('0')}
          className={`${buttonBase} ${numBtn} col-span-2 justify-self-stretch pl-7 text-left`}
        >0</button>
        <button onClick={inputDot} className={`${buttonBase} ${numBtn}`}>.</button>
        <button onClick={equals} className={`${buttonBase} ${opBtn}`}>=</button>
      </div>
    </div>
  );
};

export { Calculator };
