import React, { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from './ui/button';
import { Trash2, Download, Pen, Eraser } from 'lucide-react';
import { toast } from 'sonner';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const HandwritingCanvas = ({ onSave, initialData, canvasId }) => {
  const sigCanvas = useRef(null);
  const [penColor, setPenColor] = useState('#DDD6FE');
  const [penSize, setPenSize] = useState(2);
  const [isEraser, setIsEraser] = useState(false);
  const [smoothing, setSmoothing] = useState(0.7);
  const [minWidth, setMinWidth] = useState(0.5);
  const [maxWidth, setMaxWidth] = useState(2.5);

  useEffect(() => {
    if (initialData && sigCanvas.current) {
      sigCanvas.current.fromDataURL(initialData);
    }
  }, [initialData]);

  useEffect(() => {
    // Update canvas smoothing settings when they change
    if (sigCanvas.current && sigCanvas.current._canvas) {
      const canvas = sigCanvas.current;
      canvas.velocityFilterWeight = smoothing;
      canvas.minWidth = minWidth * penSize;
      canvas.maxWidth = maxWidth * penSize;
    }
  }, [smoothing, minWidth, maxWidth, penSize]);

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
      setPenColor('#FFFFFF'); // White color for eraser (matches canvas background)
    } else {
      setPenColor('#DDD6FE'); // Back to violet
    }
  };

  const colorOptions = [
    { name: 'Violet', value: '#DDD6FE' },
    { name: 'White', value: '#FFFFFF' },
    { name: 'Black', value: '#000000' },
    { name: 'Mint', value: '#A1E3CB' },
    { name: 'Sky', value: '#BAE6FD' },
    { name: 'Rose', value: '#FDA4AF' },
    { name: 'Amber', value: '#FDE68A' }
  ];

  const smoothingPresets = [
    { name: 'None', value: 0 },
    { name: 'Light', value: 0.3 },
    { name: 'Medium', value: 0.7 },
    { name: 'Heavy', value: 0.9 }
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

      {/* Advanced Smoothing Controls */}
      <div className="p-4 bg-card/50 border border-border/50 rounded-lg space-y-4">
        <h4 className="text-sm font-semibold flex items-center gap-2">
          <Pen className="w-4 h-4" />
          Smoothing & Quality Settings
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-xs">Smoothing Level</Label>
            <Select 
              value={smoothing.toString()} 
              onValueChange={(val) => setSmoothing(parseFloat(val))}
            >
              <SelectTrigger data-testid="smoothing-select" className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {smoothingPresets.map((preset) => (
                  <SelectItem key={preset.name} value={preset.value.toString()}>
                    {preset.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Min Width: {(minWidth * penSize).toFixed(1)}px</Label>
            <Slider
              data-testid="min-width-slider"
              value={[minWidth]}
              onValueChange={(val) => setMinWidth(val[0])}
              min={0.1}
              max={1}
              step={0.1}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Max Width: {(maxWidth * penSize).toFixed(1)}px</Label>
            <Slider
              data-testid="max-width-slider"
              value={[maxWidth]}
              onValueChange={(val) => setMaxWidth(val[0])}
              min={1}
              max={5}
              step={0.1}
              className="w-full"
            />
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          <strong>Smoothing:</strong> Higher values create smoother, more fluid strokes. 
          <strong className="ml-2">Width Range:</strong> Adjust pen pressure sensitivity and line variation.
        </div>
      </div>

      <div className="relative bg-white rounded-lg border-2 border-border overflow-hidden shadow-inner">
        <SignatureCanvas
          ref={sigCanvas}
          data-testid={`handwriting-canvas-${canvasId}`}
          canvasProps={{
            className: 'w-full h-[500px] cursor-crosshair',
            style: { touchAction: 'none' }
          }}
          penColor={penColor}
          minWidth={minWidth * penSize}
          maxWidth={maxWidth * penSize}
          velocityFilterWeight={smoothing}
          dotSize={penSize * 0.5}
          throttle={16}
          minDistance={5}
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
          <strong>Pro Tips:</strong> Use Apple Pencil or stylus for best results. Adjust smoothing for your writing style - 
          higher smoothing reduces jitter for shaky hands, lower smoothing preserves quick sketch details. 
          Vary pen pressure naturally for beautiful calligraphy-like strokes!
        </p>
      </div>
    </div>
  );
};

export default HandwritingCanvas;
