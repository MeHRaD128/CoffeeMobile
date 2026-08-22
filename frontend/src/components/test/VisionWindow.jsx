import React, { useState, useRef, useEffect } from 'react';

const VisionWindow = ({ id, title, children, initialPosition = { x: 100, y: 100 }, initialSize = { width: 620, height: 480 }, onClose }) => {
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [zIndex, setZIndex] = useState(10);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  // Bring to front
  const bringToFront = () => setZIndex(prev => Math.max(prev, 100) + 1);

  // Drag Logic
  const handleMouseDown = (e) => {
    if (e.target.closest('.resize-handle')) return;
    bringToFront();
    setIsDragging(true);
    dragRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  // Resize Logic
  const handleResizeMouseDown = (e) => {
    bringToFront();
    setIsResizing(true);
    resizeRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height
    };
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && dragRef.current) {
        setPosition({
          x: e.clientX - dragRef.current.x,
          y: e.clientY - dragRef.current.y
        });
      }

      if (isResizing && resizeRef.current) {
        const newWidth = Math.max(320, resizeRef.current.width + (e.clientX - resizeRef.current.x));
        const newHeight = Math.max(240, resizeRef.current.height + (e.clientY - resizeRef.current.y));
        
        setSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing]);

  return (
    <div
      className="absolute rounded-3xl overflow-hidden border border-white/20 shadow-glass transition-all duration-200"
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex: zIndex,
      }}
      onMouseDown={bringToFront}
    >
      {/* Glass Background */}
      <div className="absolute inset-0 bg-white/10 dark:bg-neutral-900/70 backdrop-blur-2xl border border-white/30" />

      {/* Header (Ornament) */}
      <div 
        className="relative h-11 flex items-center px-4 border-b border-white/10 bg-white/5 cursor-move select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="flex gap-1.5 absolute left-4">
          <div onClick={onClose} className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>

        <div className="mx-auto text-sm font-medium text-white/90 tracking-wide">
          {title}
        </div>
      </div>

      {/* Content */}
      <div className="relative h-[calc(100%-44px)] overflow-auto text-white p-6">
        {children}
      </div>

      {/* Resize Handle */}
      <div 
        ref={resizeRef}
        className="resize-handle absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize"
        onMouseDown={handleResizeMouseDown}
      />
    </div>
  );
};

export default VisionWindow;

