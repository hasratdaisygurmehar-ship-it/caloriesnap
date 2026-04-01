"use client";

import React, { useState, useCallback } from 'react';
import { Display } from './Display';
import { CalcButton } from './CalcButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Divide, X, Minus, Plus, Equal, Percent } from 'lucide-react';

export const Calculator: React.FC = () => {
  const [currentValue, setCurrentValue] = useState('0');
  const [expression, setExpression] = useState('');
  const [operator, setOperator] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [waitingForNext, setWaitingForNext] = useState(false);

  const clearAll = useCallback(() => {
    setCurrentValue('0');
    setExpression('');
    setOperator(null);
    setPreviousValue(null);
    setWaitingForNext(false);
  }, []);

  const inputDigit = useCallback((digit: string) => {
    if (waitingForNext) {
      setCurrentValue(digit);
      setWaitingForNext(false);
    } else {
      setCurrentValue(currentValue === '0' ? digit : currentValue + digit);
    }
  }, [currentValue, waitingForNext]);

  const inputDecimal = useCallback(() => {
    if (waitingForNext) {
      setCurrentValue('0.');
      setWaitingForNext(false);
      return;
    }
    if (!currentValue.includes('.')) {
      setCurrentValue(currentValue + '.');
    }
  }, [currentValue, waitingForNext]);

  const performCalculation = useCallback(() => {
    const prev = parseFloat(previousValue || '0');
    const current = parseFloat(currentValue);

    switch (operator) {
      case '+': return prev + current;
      case '-': return prev - current;
      case '×': return prev * current;
      case '÷': return prev / current;
      default: return current;
    }
  }, [currentValue, previousValue, operator]);

  const handleOperator = useCallback((nextOperator: string) => {
    if (previousValue === null) {
      setPreviousValue(currentValue);
      setExpression(`${currentValue} ${nextOperator}`);
    } else if (operator) {
      const result = performCalculation();
      setPreviousValue(String(result));
      setCurrentValue(String(result));
      setExpression(`${result} ${nextOperator}`);
    }

    setWaitingForNext(true);
    setOperator(nextOperator);
  }, [currentValue, previousValue, operator, performCalculation]);

  const handleEqual = useCallback(() => {
    if (!operator || previousValue === null) return;

    const result = performCalculation();
    setExpression(`${expression} ${currentValue} =`);
    setCurrentValue(String(result));
    setPreviousValue(null);
    setOperator(null);
    setWaitingForNext(true);
  }, [currentValue, previousValue, operator, expression, performCalculation]);

  const toggleSign = useCallback(() => {
    setCurrentValue(prev => (parseFloat(prev) * -1).toString());
  }, []);

  const handlePercent = useCallback(() => {
    setCurrentValue(prev => (parseFloat(prev) / 100).toString());
  }, []);

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl bg-white/80 backdrop-blur-md border-border rounded-[2rem] overflow-hidden">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-primary font-bold tracking-tight text-xl">CalcQuick</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <Display value={currentValue} expression={expression} />
        
        <div className="grid grid-cols-4 gap-3">
          {/* Row 1 */}
          <CalcButton label="AC" onClick={clearAll} variant="clear" />
          <CalcButton label={<span className="text-2xl font-medium">±</span>} onClick={toggleSign} variant="default" />
          <CalcButton label={<Percent className="w-5 h-5" />} onClick={handlePercent} variant="default" />
          <CalcButton label={<Divide className="w-5 h-5" />} onClick={() => handleOperator('÷')} variant="operator" />

          {/* Row 2 */}
          <CalcButton label="7" onClick={() => inputDigit('7')} />
          <CalcButton label="8" onClick={() => inputDigit('8')} />
          <CalcButton label="9" onClick={() => inputDigit('9')} />
          <CalcButton label={<X className="w-5 h-5" />} onClick={() => handleOperator('×')} variant="operator" />

          {/* Row 3 */}
          <CalcButton label="4" onClick={() => inputDigit('4')} />
          <CalcButton label="5" onClick={() => inputDigit('5')} />
          <CalcButton label="6" onClick={() => inputDigit('6')} />
          <CalcButton label={<Minus className="w-5 h-5" />} onClick={() => handleOperator('-')} variant="operator" />

          {/* Row 4 */}
          <CalcButton label="1" onClick={() => inputDigit('1')} />
          <CalcButton label="2" onClick={() => inputDigit('2')} />
          <CalcButton label="3" onClick={() => inputDigit('3')} />
          <CalcButton label={<Plus className="w-5 h-5" />} onClick={() => handleOperator('+')} variant="operator" />

          {/* Row 5 */}
          <CalcButton label="0" onClick={() => inputDigit('0')} className="col-span-2" />
          <CalcButton label="." onClick={inputDecimal} />
          <CalcButton label={<Equal className="w-6 h-6" />} onClick={handleEqual} variant="accent" />
        </div>
      </CardContent>
    </Card>
  );
};