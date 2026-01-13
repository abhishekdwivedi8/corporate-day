import { useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

interface ClockTimePickerProps {
  value: string;
  onChange: (time: string) => void;
  label: string;
}

export const ClockTimePicker = ({ value, onChange, label }: ClockTimePickerProps) => {
  const [isSelectingHours, setIsSelectingHours] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const clockRef = useRef<HTMLDivElement>(null);

  const [hours, minutes] = value ? value.split(":").map(Number) : [9, 0];

  const getAngleFromPosition = useCallback((clientX: number, clientY: number) => {
    if (!clockRef.current) return 0;
    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI) + 90;
    return angle < 0 ? angle + 360 : angle;
  }, []);

  const handleClockInteraction = useCallback((clientX: number, clientY: number) => {
    const angle = getAngleFromPosition(clientX, clientY);
    
    if (isSelectingHours) {
      let hour = Math.round(angle / 30);
      if (hour === 0) hour = 12;
      if (hour > 12) hour = hour - 12;
      // Convert to 24h format based on current time
      const finalHour = hours >= 12 ? (hour === 12 ? 12 : hour + 12) : (hour === 12 ? 0 : hour);
      onChange(`${String(finalHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
    } else {
      const minute = Math.round(angle / 6) % 60;
      onChange(`${String(hours).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    }
  }, [getAngleFromPosition, isSelectingHours, hours, minutes, onChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleClockInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleClockInteraction(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      if (isSelectingHours) {
        setIsSelectingHours(false);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleClockInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleClockInteraction(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = () => {
    if (isDragging) {
      setIsDragging(false);
      if (isSelectingHours) {
        setIsSelectingHours(false);
      }
    }
  };

  const toggleAmPm = () => {
    const newHours = hours >= 12 ? hours - 12 : hours + 12;
    onChange(`${String(newHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
  };

  const hourAngle = ((hours % 12) / 12) * 360;
  const minuteAngle = (minutes / 60) * 360;
  const currentAngle = isSelectingHours ? hourAngle : minuteAngle;

  const hourNumbers = Array.from({ length: 12 }, (_, i) => i + 1);
  const minuteNumbers = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  return (
    <div className="flex flex-col items-center gap-3">
      <span className="text-sm font-medium text-foreground">{label}</span>
      
      {/* Digital Display */}
      <div className="flex items-center gap-1 text-2xl font-mono">
        <button
          type="button"
          onClick={() => setIsSelectingHours(true)}
          className={cn(
            "px-2 py-1 rounded transition-colors",
            isSelectingHours ? "bg-primary text-primary-foreground" : "hover:bg-muted"
          )}
        >
          {String(hours).padStart(2, '0')}
        </button>
        <span>:</span>
        <button
          type="button"
          onClick={() => setIsSelectingHours(false)}
          className={cn(
            "px-2 py-1 rounded transition-colors",
            !isSelectingHours ? "bg-primary text-primary-foreground" : "hover:bg-muted"
          )}
        >
          {String(minutes).padStart(2, '0')}
        </button>
        <button
          type="button"
          onClick={toggleAmPm}
          className="ml-2 px-2 py-1 text-sm rounded bg-secondary text-secondary-foreground hover:opacity-80 transition-opacity"
        >
          {hours >= 12 ? 'PM' : 'AM'}
        </button>
      </div>

      {/* Clock Face */}
      <div
        ref={clockRef}
        className="relative w-48 h-48 rounded-full bg-card border-2 border-border cursor-pointer select-none shadow-lg"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Clock Hand */}
        <div
          className="absolute left-1/2 bottom-1/2 origin-bottom transition-transform duration-100"
          style={{
            transform: `translateX(-50%) rotate(${currentAngle}deg)`,
            width: '2px',
            height: isSelectingHours ? '60px' : '70px',
            backgroundColor: 'hsl(var(--primary))',
          }}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-primary" />
        </div>

        {/* Center Dot */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary" />

        {/* Numbers */}
        {(isSelectingHours ? hourNumbers : minuteNumbers).map((num, i) => {
          const angle = isSelectingHours ? (num * 30 - 90) : (num * 6 - 90);
          const radius = 72;
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius;
          const isSelected = isSelectingHours 
            ? (hours % 12 === num || (num === 12 && hours % 12 === 0))
            : minutes === num;

          return (
            <span
              key={num}
              className={cn(
                "absolute text-sm font-medium transition-colors",
                isSelected ? "text-primary font-bold" : "text-foreground"
              )}
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {isSelectingHours ? num : String(num).padStart(2, '0')}
            </span>
          );
        })}
      </div>
    </div>
  );
};
