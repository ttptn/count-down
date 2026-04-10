/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef, useMemo, UIEvent } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import { Play, Pause, RotateCcw, Timer, Settings2, Check, X } from 'lucide-react';

const DEFAULT_INITIAL_TIME = 3 * 60 * 60; // 3 hours in seconds

// --- Components ---

interface WheelPickerProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}

/**
 * A high-fidelity wheel picker inspired by iOS.
 * Uses motion for smooth dragging and snapping.
 */
function WheelPicker({ value, max, onChange, label }: WheelPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemHeight = 44; // Height of each item in pixels
  const visibleItems = 5; // Number of visible items in the wheel
  const centerOffset = Math.floor(visibleItems / 2) * itemHeight;
  
  // Generate range of numbers
  const items = useMemo(() => Array.from({ length: max + 1 }, (_, i) => i), [max]);
  
  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    const selectedIndex = Math.round(scrollTop / itemHeight);
    if (selectedIndex !== value && selectedIndex >= 0 && selectedIndex <= max) {
      onChange(selectedIndex);
    }
  };

  // Initial scroll position
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = value * itemHeight;
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-[220px] w-20 md:w-24 overflow-hidden flex flex-col items-center">
        {/* Selection Overlay */}
        <div className="absolute top-1/2 left-0 right-0 h-[44px] -translate-y-1/2 bg-apple-gray-100/50 rounded-xl pointer-events-none z-10" />
        
        {/* Scrollable Area */}
        <div 
          ref={containerRef}
          onScroll={handleScroll}
          className="h-full w-full overflow-y-scroll scrollbar-hide snap-y snap-mandatory py-[88px]"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((item) => {
            const isSelected = item === value;
            return (
              <div 
                key={item}
                className={`h-[44px] flex items-center justify-center snap-center transition-all duration-200 ${
                  isSelected ? 'text-apple-gray-500 font-semibold text-2xl' : 'text-apple-gray-300 text-lg'
                }`}
              >
                {item.toString().padStart(2, '0')}
              </div>
            );
          })}
        </div>
      </div>
      <span className="text-[10px] md:text-xs font-medium uppercase tracking-widest text-apple-gray-300">
        {label}
      </span>
    </div>
  );
}

interface DigitProps {
  value: number;
  label?: string;
}

function Digit({ value, label }: DigitProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-16 md:h-32 md:w-24 overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-apple-gray-100 flex items-center justify-center">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="text-5xl md:text-7xl font-semibold tracking-tighter text-apple-gray-500"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      {label && (
        <span className="text-[10px] md:text-xs font-medium uppercase tracking-widest text-apple-gray-300">
          {label}
        </span>
      )}
    </div>
  );
}

function TimeSegment({ value, label }: { value: number; label: string }) {
  const tens = Math.floor(value / 10);
  const ones = value % 10;

  return (
    <div className="flex gap-1 md:gap-2">
      <Digit value={tens} label={label} />
      <Digit value={ones} />
    </div>
  );
}

export default function App() {
  const [initialTime, setInitialTime] = useState(DEFAULT_INITIAL_TIME);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_INITIAL_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isSetting, setIsSetting] = useState(false);
  
  // Picker states
  const [pickerH, setPickerH] = useState(3);
  const [pickerM, setPickerM] = useState(0);
  const [pickerS, setPickerS] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const resetTimer = useCallback(() => {
    setTimeLeft(initialTime);
    setIsActive(false);
  }, [initialTime]);

  const toggleTimer = useCallback(() => {
    if (timeLeft > 0) {
      setIsActive((prev) => !prev);
    }
  }, [timeLeft]);

  const handleSetTime = () => {
    const totalSeconds = pickerH * 3600 + pickerM * 60 + pickerS;
    
    if (totalSeconds > 0) {
      setInitialTime(totalSeconds);
      setTimeLeft(totalSeconds);
      setIsSetting(false);
      setIsActive(false);
    }
  };

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-apple-gray-50 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl flex flex-col items-center gap-12"
      >
        {/* Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-apple-gray-100">
            <Timer className="w-6 h-6 text-apple-gray-500" />
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-apple-gray-500">
            Focus Session
          </h1>
          <p className="text-apple-gray-300 text-sm md:text-base font-medium">
            {isActive ? "Deep work in progress..." : "Ready to start your session?"}
          </p>
        </div>

        {/* Main Display Area */}
        <div className="relative min-h-[220px] flex items-center justify-center w-full">
          <AnimatePresence mode="wait">
            {!isSetting ? (
              <motion.div
                key="timer"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="flex items-start gap-4 md:gap-8"
              >
                <TimeSegment value={hours} label="Hours" />
                <div className="pt-8 md:pt-12 text-apple-gray-200 text-3xl md:text-5xl font-light">:</div>
                <TimeSegment value={minutes} label="Minutes" />
                <div className="pt-8 md:pt-12 text-apple-gray-200 text-3xl md:text-5xl font-light">:</div>
                <TimeSegment value={seconds} label="Seconds" />
              </motion.div>
            ) : (
              <motion.div
                key="setter"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="flex items-center gap-4 md:gap-8 bg-white p-8 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-apple-gray-100"
              >
                <WheelPicker value={pickerH} max={23} onChange={setPickerH} label="Hours" />
                <div className="text-apple-gray-200 text-3xl md:text-5xl font-light mb-6">:</div>
                <WheelPicker value={pickerM} max={59} onChange={setPickerM} label="Min" />
                <div className="text-apple-gray-200 text-3xl md:text-5xl font-light mb-6">:</div>
                <WheelPicker value={pickerS} max={59} onChange={setPickerS} label="Sec" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          {!isSetting ? (
            <>
              <button
                onClick={() => {
                  setIsSetting(true);
                  setIsActive(false);
                  setPickerH(hours);
                  setPickerM(minutes);
                  setPickerS(seconds);
                }}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-white border border-apple-gray-100 text-apple-gray-300 hover:text-apple-gray-500 hover:bg-apple-gray-100 transition-all active:scale-90"
                title="Set Timer"
              >
                <Settings2 className="w-5 h-5" />
              </button>

              <button
                onClick={toggleTimer}
                disabled={timeLeft === 0}
                className={`group relative flex items-center justify-center w-20 h-20 rounded-full text-white shadow-lg hover:scale-105 transition-all active:scale-95 ${
                  timeLeft === 0 ? 'bg-apple-gray-200 cursor-not-allowed' : 'bg-apple-gray-500'
                }`}
              >
                {isActive ? (
                  <Pause className="w-8 h-8 fill-current" />
                ) : (
                  <Play className="w-8 h-8 fill-current ml-1" />
                )}
              </button>
              
              <button
                onClick={resetTimer}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-white border border-apple-gray-100 text-apple-gray-300 hover:text-apple-gray-500 hover:bg-apple-gray-100 transition-all active:scale-90"
                title="Reset"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSetting(false)}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-apple-gray-100 text-apple-gray-300 hover:text-apple-gray-500 transition-all font-medium"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                onClick={handleSetTime}
                className="flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-apple-gray-500 text-white shadow-lg hover:scale-105 transition-all active:scale-95 font-medium"
              >
                <Check className="w-5 h-5" />
                Set Timer
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {!isSetting && (
          <div className="w-full max-w-md h-1.5 bg-apple-gray-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: "100%" }}
              animate={{ width: `${(timeLeft / initialTime) * 100}%` }}
              transition={{ duration: 1, ease: "linear" }}
              className="h-full bg-apple-gray-500 rounded-full"
            />
          </div>
        )}
      </motion.div>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-apple-gray-100 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-apple-gray-100 rounded-full blur-[120px] opacity-50" />
      </div>
    </div>
  );
}
