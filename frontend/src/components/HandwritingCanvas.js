import React, { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from './ui/button';
import { Trash2, Download, Pen, Eraser } from 'lucide-react';
import { toast } from 'sonner';

const HandwritingCanvas = ({ onSave, initialData, canvasId }) => {
  const sigCanvas = useRef(null);
  const [penColor, setPenColor] = useState('#DDD6FE');
  const [penSize, setPenSize] = useState(2);
  const [isEraser, setIsEraser] = useState(false);

  useEffect(() => {
    if (initialData && sigCanvas.current) {
      sigCanvas.current.fromDataURL(initialData);
    }
  }, [initialData]);

  const clear = () => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
      toast.success('Canvas cleared');
    }
  };

  const save = () => {
    if (sigCanvas.current) {
      if (sigCanvas.current.isEmpty()) {
        toast.error('Canvas is empty');
        return;
      }
      const dataURL = sigCanvas.current.toDataURL('image/png');
      onSave(dataURL);
      toast.success('Handwritten note saved!');
    }
  };

  const download = () => {
    if (sigCanvas.current) {
      if (sigCanvas.current.isEmpty()) {
        toast.error('Canvas is empty');
        return;
      }
      const dataURL = sigCanvas.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `handwritten-note-${Date.now()}.png`;
      link.href = dataURL;
      link.click();
      toast.success('Note downloaded!');
    }
  };

  const toggleEraser = () => {
    setIsEraser(!isEraser);
    if (!isEraser) {
      setPenColor('#09090B'); // Background color for eraser
    } else {
      setPenColor('#DDD6FE'); // Back to violet
    }
  };

  const colorOptions = [
    { name: 'Violet', value: '#DDD6FE' },
    { name: 'White', value: '#FFFFFF' },
    { name: 'Mint', value: '#A1E3CB' },
    { name: 'Sky', value: '#BAE6FD' },
    { name: 'Rose', value: '#FDA4AF' },
    { name: 'Amber', value: '#FDE68A' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 p-4 bg-background/50 rounded-lg border border-border/50">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Color:</span>
          <div className="flex gap-2">
            {colorOptions.map((color) => (
              <button
                key={color.value}
                data-testid={`pen-color-${color.name.toLowerCase()}`}
                onClick={() => {
                  setPenColor(color.value);
                  setIsEraser(false);
                }}
                className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                  penColor === color.value && !isEraser
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border/50'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Size:</span>
          <input
            type="range"
            data-testid="pen-size-slider"
            min="1"
            max="10"
            value={penSize}
            onChange={(e) => setPenSize(parseInt(e.target.value))}
            className="w-24"
          />
          <span className="text-sm font-medium w-6">{penSize}</span>
        </div>

        <Button
          variant={isEraser ? 'default' : 'outline'}
          size="sm"
          data-testid="eraser-btn"
          onClick={toggleEraser}
        >
          <Eraser className="w-4 h-4 mr-2" />
          Eraser
        </Button>
      </div>

      <div className="relative bg-white rounded-lg border-2 border-border overflow-hidden">
        <SignatureCanvas
          ref={sigCanvas}
          data-testid={`handwriting-canvas-${canvasId}`}
          canvasProps={{
            className: 'w-full h-[500px] cursor-crosshair',
            style: { touchAction: 'none' }
          }}
          penColor={penColor}
          minWidth={penSize * 0.5}
          maxWidth={penSize * 1.5}
          velocityFilterWeight={0.7}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" data-testid="clear-canvas-btn" onClick={clear}>
          <Trash2 className="w-4 h-4 mr-2" />
          Clear
        </Button>
        <Button variant="outline" data-testid="download-note-btn" onClick={download}>
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
        <Button data-testid="save-handwritten-note-btn" onClick={save} className="ml-auto">
          Save Note
        </Button>
      </div>

      <div className="p-4 bg-card/50 border border-border/50 rounded-lg">
        <p className="text-xs text-muted-foreground">
          <strong>Tip:</strong> Use Apple Pencil or your finger to write, draw, or sketch notes. 
          Adjust pen color and size for better control. Perfect for diagrams, signatures, and quick annotations!
        </p>
      </div>
    </div>
  );
};

export default HandwritingCanvas;
