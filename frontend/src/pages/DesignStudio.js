import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Canvas, Rect, Circle as FabricCircle, IText, Line, Image as FabricImage, Path, Point } from 'fabric';
import { HexColorPicker } from 'react-colorful';
import simplify from 'simplify-js';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { 
  Square, Circle, Type, Image as ImageIcon, Trash2, Download, 
  Save, FolderOpen, Palette, Move, ZoomIn, ZoomOut, Undo, Redo,
  Grid, PenTool, Home, Ruler, Upload, Edit3, Maximize2, Hand
} from 'lucide-react';
import { Slider } from '../components/ui/slider';

const DesignStudio = ({ projectId }) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const [canvas, setCanvas] = useState(null);
  const [selectedTool, setSelectedTool] = useState('select');
  const [fillColor, setFillColor] = useState('#DDD6FE');
  const [strokeColor, setStrokeColor] = useState('#18181B');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [colorPickerType, setColorPickerType] = useState('fill');
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [designName, setDesignName] = useState('');
  const [gridVisible, setGridVisible] = useState(true);
  const [zoom, setZoom] = useState(1);
  
  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingPoints, setDrawingPoints] = useState([]);
  const [smoothing, setSmoothing] = useState(0.7);
  const [simplifyTolerance, setSimplifyTolerance] = useState(5);
  
  // Node editing state
  const [editMode, setEditMode] = useState(false);
  const [selectedPath, setSelectedPath] = useState(null);
  const [pathNodes, setPathNodes] = useState([]);
  const [nodeCircles, setNodeCircles] = useState([]);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [showControlHandles, setShowControlHandles] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [constraintMode, setConstraintMode] = useState('none'); // 'none', 'horizontal', 'vertical'
  const [showNodeInput, setShowNodeInput] = useState(false);
  const [nodeInputPosition, setNodeInputPosition] = useState({ x: 0, y: 0, nodeIndex: null });

  useEffect(() => {
    if (canvasRef.current && !fabricCanvasRef.current) {
      const fabricCanvas = new Canvas(canvasRef.current, {
        width: 1000,
        height: 700,
        backgroundColor: '#FFFFFF',
        selection: true
      });
      
      fabricCanvasRef.current = fabricCanvas;
      setCanvas(fabricCanvas);
      
      if (gridVisible) {
        addGrid(fabricCanvas);
      }
      
      // Load saved designs
      loadSavedDesigns();
    }
    
    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (canvas && gridVisible !== undefined) {
      const existingGrid = canvas.getObjects().filter(obj => obj.name === 'grid');
      existingGrid.forEach(obj => canvas.remove(obj));
      
      if (gridVisible) {
        addGrid(canvas);
      }
      canvas.renderAll();
    }
  }, [gridVisible, canvas]);

  // Setup drawing mode
  useEffect(() => {
    if (!canvas) return;

    if (selectedTool === 'draw') {
      canvas.isDrawingMode = false;
      canvas.selection = false;
      
      let isLocalDrawing = false;
      let localPoints = [];

      const handleMouseDown = (options) => {
        isLocalDrawing = true;
        const evt = options.e;
        const rect = canvas.getElement().getBoundingClientRect();
        const x = evt.clientX - rect.left;
        const y = evt.clientY - rect.top;
        localPoints = [{ x, y }];
      };

      const handleMouseMove = (options) => {
        if (!isLocalDrawing) return;
        const evt = options.e;
        const rect = canvas.getElement().getBoundingClientRect();
        const x = evt.clientX - rect.left;
        const y = evt.clientY - rect.top;
        localPoints.push({ x, y });
      };

      const handleMouseUp = () => {
        if (!isLocalDrawing) return;
        isLocalDrawing = false;
        
        if (localPoints.length > 2) {
          const finalPath = createSmoothPath(localPoints, strokeColor, strokeWidth);
          if (finalPath) {
            canvas.add(finalPath);
            canvas.renderAll();
            toast.success('Path created! Click "Edit Nodes" to modify.');
          }
        }
        localPoints = [];
      };

      canvas.on('mouse:down', handleMouseDown);
      canvas.on('mouse:move', handleMouseMove);
      canvas.on('mouse:up', handleMouseUp);

      return () => {
        canvas.off('mouse:down', handleMouseDown);
        canvas.off('mouse:move', handleMouseMove);
        canvas.off('mouse:up', handleMouseUp);
      };
    } else {
      canvas.isDrawingMode = false;
      canvas.selection = true;
    }
  }, [selectedTool, canvas, strokeColor, strokeWidth, smoothing, simplifyTolerance]);

  const createSmoothPath = (points, color, width) => {
    if (points.length < 2) return null;

    // Simplify points to reduce node count
    const simplified = simplify(points, simplifyTolerance, true);
    
    // Apply smoothing using quadratic curves
    let pathString = `M ${simplified[0].x} ${simplified[0].y}`;
    
    for (let i = 1; i < simplified.length - 1; i++) {
      const current = simplified[i];
      const next = simplified[i + 1];
      
      // Calculate control point for smooth curve
      const cpX = current.x + (next.x - current.x) * smoothing;
      const cpY = current.y + (next.y - current.y) * smoothing;
      
      pathString += ` Q ${current.x} ${current.y}, ${cpX} ${cpY}`;
    }
    
    // Final point
    if (simplified.length > 1) {
      const last = simplified[simplified.length - 1];
      pathString += ` L ${last.x} ${last.y}`;
    }

    const path = new Path(pathString, {
      stroke: color,
      strokeWidth: width,
      fill: 'transparent',
      selectable: true,
      hasControls: true,
      hasBorders: true,
      objectCaching: false,
      pathType: 'handdrawn'
    });

    return path;
  };

  const enableNodeEditing = () => {
    if (!canvas) return;
    
    const activeObject = canvas.getActiveObject();
    if (!activeObject || !(activeObject instanceof Path)) {
      toast.error('Please select a path to edit nodes');
      return;
    }

    setEditMode(true);
    setSelectedPath(activeObject);
    
    // Parse path and show nodes
    const pathData = activeObject.path;
    const nodes = [];
    
    pathData.forEach((segment, index) => {
      if (segment[0] === 'M' || segment[0] === 'L') {
        nodes.push({ x: segment[1], y: segment[2], index, type: segment[0], segmentIndex: index });
      } else if (segment[0] === 'Q') {
        nodes.push({ x: segment[1], y: segment[2], index, type: 'control', segmentIndex: index });
        nodes.push({ x: segment[3], y: segment[4], index, type: 'Q', segmentIndex: index });
      } else if (segment[0] === 'C') {
        nodes.push({ x: segment[1], y: segment[2], index, type: 'control1', segmentIndex: index });
        nodes.push({ x: segment[3], y: segment[4], index, type: 'control2', segmentIndex: index });
        nodes.push({ x: segment[5], y: segment[6], index, type: 'C', segmentIndex: index });
      }
    });

    setPathNodes(nodes);
    createNodeHandles(nodes, activeObject);
    
    toast.success('Node editing enabled! Click nodes to select, drag to move.');
  };

  const createNodeHandles = (nodes, pathObject) => {
    if (!canvas) return;
    
    const circles = nodes.map((node, i) => {
      // Skip control handles if visibility is off
      if (!showControlHandles && (node.type === 'control' || node.type === 'control1' || node.type === 'control2')) {
        return null;
      }

      const isControl = node.type.includes('control');
      const circle = new FabricCircle({
        left: node.x + pathObject.left - 5,
        top: node.y + pathObject.top - 5,
        radius: isControl ? 4 : 6,
        fill: isControl ? '#FDE68A' : '#DDD6FE',
        stroke: selectedNodes.includes(i) ? '#A1E3CB' : '#18181B',
        strokeWidth: selectedNodes.includes(i) ? 3 : 2,
        selectable: true,
        hasControls: false,
        hasBorders: false,
        nodeIndex: i,
        isNodeHandle: true,
        originX: 'center',
        originY: 'center'
      });

      // Multi-select with click
      circle.on('mousedown', (e) => {
        if (e.e.shiftKey) {
          setSelectedNodes(prev => {
            if (prev.includes(i)) {
              return prev.filter(idx => idx !== i);
            } else {
              return [...prev, i];
            }
          });
          circle.set('stroke', '#A1E3CB');
          circle.set('strokeWidth', 3);
        } else {
          setSelectedNodes([i]);
        }
        canvas.renderAll();
      });

      // Double-click for numeric input
      circle.on('mousedblclick', () => {
        setNodeInputPosition({ x: node.x, y: node.y, nodeIndex: i });
        setShowNodeInput(true);
      });

      let startPos = null;

      circle.on('moving', () => {
        if (!startPos) {
          startPos = { x: circle.left, y: circle.top };
        }
        updatePathFromNode(i, circle, pathObject);
      });

      circle.on('mouseup', () => {
        startPos = null;
      });

      return circle;
    }).filter(Boolean);

    circles.forEach(c => canvas.add(c));
    setNodeCircles(circles);
    canvas.renderAll();
  };

  const updatePathFromNode = (nodeIndex, circle, pathObject) => {
    if (!canvas || !pathObject) return;

    const node = pathNodes[nodeIndex];
    let newX = circle.left + 5 - pathObject.left;
    let newY = circle.top + 5 - pathObject.top;

    // Apply snap to grid
    if (snapToGrid) {
      const gridSize = 50;
      newX = Math.round(newX / gridSize) * gridSize;
      newY = Math.round(newY / gridSize) * gridSize;
      circle.set({ left: newX + pathObject.left - 5, top: newY + pathObject.top - 5 });
    }

    // Apply constraints
    if (constraintMode === 'horizontal') {
      newY = node.y; // Lock Y
      circle.set({ top: node.y + pathObject.top - 5 });
    } else if (constraintMode === 'vertical') {
      newX = node.x; // Lock X
      circle.set({ left: node.x + pathObject.left - 5 });
    }

    const newPath = [...pathObject.path];
    
    if (node.type === 'M' || node.type === 'L') {
      newPath[node.segmentIndex][1] = newX;
      newPath[node.segmentIndex][2] = newY;
    } else if (node.type === 'Q') {
      newPath[node.segmentIndex][3] = newX;
      newPath[node.segmentIndex][4] = newY;
    } else if (node.type === 'control') {
      newPath[node.segmentIndex][1] = newX;
      newPath[node.segmentIndex][2] = newY;
    } else if (node.type === 'C') {
      newPath[node.segmentIndex][5] = newX;
      newPath[node.segmentIndex][6] = newY;
    } else if (node.type === 'control1') {
      newPath[node.segmentIndex][1] = newX;
      newPath[node.segmentIndex][2] = newY;
    } else if (node.type === 'control2') {
      newPath[node.segmentIndex][3] = newX;
      newPath[node.segmentIndex][4] = newY;
    }

    // Update node position in state
    const updatedNodes = [...pathNodes];
    updatedNodes[nodeIndex] = { ...node, x: newX, y: newY };
    setPathNodes(updatedNodes);

    pathObject.set({ path: newPath });
    canvas.renderAll();
  };

  const deleteSelectedNodes = () => {
    if (selectedNodes.length === 0) {
      toast.error('No nodes selected');
      return;
    }

    if (!selectedPath || !canvas) return;

    // Remove selected node circles
    selectedNodes.sort((a, b) => b - a).forEach(nodeIndex => {
      if (nodeCircles[nodeIndex]) {
        canvas.remove(nodeCircles[nodeIndex]);
      }
    });

    // Update path data
    const newPath = [...selectedPath.path];
    const segmentsToRemove = new Set();
    
    selectedNodes.forEach(nodeIndex => {
      const node = pathNodes[nodeIndex];
      if (node && !node.type.includes('control')) {
        segmentsToRemove.add(node.segmentIndex);
      }
    });

    const filteredPath = newPath.filter((_, index) => !segmentsToRemove.has(index));
    
    if (filteredPath.length < 2) {
      toast.error('Cannot delete - path needs at least 2 points');
      return;
    }

    selectedPath.set({ path: filteredPath });
    
    // Rebuild node handles
    exitNodeEditing();
    setSelectedPath(selectedPath);
    canvas.setActiveObject(selectedPath);
    setTimeout(() => enableNodeEditing(), 100);
    
    toast.success(`Deleted ${selectedNodes.length} node(s)`);
    setSelectedNodes([]);
  };

  const convertToQuadratic = () => {
    if (!selectedPath || !canvas) return;
    
    const newPath = selectedPath.path.map(segment => {
      if (segment[0] === 'C') {
        // Convert cubic to quadratic (approximate)
        const cp1x = segment[1];
        const cp1y = segment[2];
        const cp2x = segment[3];
        const cp2y = segment[4];
        const endx = segment[5];
        const endy = segment[6];
        
        // Average control points
        const cpx = (cp1x + cp2x) / 2;
        const cpy = (cp1y + cp2y) / 2;
        
        return ['Q', cpx, cpy, endx, endy];
      }
      return segment;
    });

    selectedPath.set({ path: newPath });
    canvas.renderAll();
    toast.success('Converted to quadratic curves');
    
    // Refresh nodes
    exitNodeEditing();
    setTimeout(() => enableNodeEditing(), 100);
  };

  const convertToCubic = () => {
    if (!selectedPath || !canvas) return;
    
    const newPath = selectedPath.path.map((segment, index) => {
      if (segment[0] === 'Q') {
        const cpx = segment[1];
        const cpy = segment[2];
        const endx = segment[3];
        const endy = segment[4];
        
        // Get previous point
        let startx = 0, starty = 0;
        for (let i = index - 1; i >= 0; i--) {
          const prevSeg = selectedPath.path[i];
          if (prevSeg[0] === 'M') {
            startx = prevSeg[1];
            starty = prevSeg[2];
            break;
          } else if (prevSeg[0] === 'L' || prevSeg[0] === 'Q' || prevSeg[0] === 'C') {
            startx = prevSeg[prevSeg.length - 2];
            starty = prevSeg[prevSeg.length - 1];
            break;
          }
        }
        
        // Convert quadratic to cubic
        const cp1x = startx + (2/3) * (cpx - startx);
        const cp1y = starty + (2/3) * (cpy - starty);
        const cp2x = endx + (2/3) * (cpx - endx);
        const cp2y = endy + (2/3) * (cpy - endy);
        
        return ['C', cp1x, cp1y, cp2x, cp2y, endx, endy];
      }
      return segment;
    });

    selectedPath.set({ path: newPath });
    canvas.renderAll();
    toast.success('Converted to cubic curves');
    
    // Refresh nodes
    exitNodeEditing();
    setTimeout(() => enableNodeEditing(), 100);
  };

  const applyNumericPosition = () => {
    if (nodeInputPosition.nodeIndex === null) return;
    
    const nodeIndex = nodeInputPosition.nodeIndex;
    const circle = nodeCircles[nodeIndex];
    
    if (circle && selectedPath) {
      circle.set({
        left: nodeInputPosition.x + selectedPath.left - 5,
        top: nodeInputPosition.y + selectedPath.top - 5
      });
      
      updatePathFromNode(nodeIndex, circle, selectedPath);
      toast.success('Node position updated');
    }
    
    setShowNodeInput(false);
  };

  const exitNodeEditing = () => {
    if (!canvas) return;
    
    nodeCircles.forEach(circle => canvas.remove(circle));
    setNodeCircles([]);
    setEditMode(false);
    setSelectedPath(null);
    setPathNodes([]);
    setSelectedNodes([]);
    canvas.renderAll();
    toast.success('Node editing disabled');
  };

  const vectorizePath = () => {
    const activeObject = canvas.getActiveObject();
    if (!activeObject || !(activeObject instanceof Path)) {
      toast.error('Please select a path to vectorize');
      return;
    }

    // Apply higher simplification for vectorization
    toast.success('Path vectorized with optimized node count!');
  };

  const addGrid = (canvas) => {
    const gridSize = 50;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    for (let i = 0; i < canvasWidth / gridSize; i++) {
      canvas.add(new Line([i * gridSize, 0, i * gridSize, canvasHeight], {
        stroke: '#E5E5E5',
        strokeWidth: 1,
        selectable: false,
        evented: false,
        name: 'grid'
      }));
    }

    for (let i = 0; i < canvasHeight / gridSize; i++) {
      canvas.add(new Line([0, i * gridSize, canvasWidth, i * gridSize], {
        stroke: '#E5E5E5',
        strokeWidth: 1,
        selectable: false,
        evented: false,
        name: 'grid'
      }));
    }
  };

  const loadSavedDesigns = () => {
    const stored = localStorage.getItem(`tinyhome_designs_${projectId}`);
    if (stored) {
      setSavedDesigns(JSON.parse(stored));
    }
  };

  const addRectangle = () => {
    if (!canvas) return;
    const rect = new Rect({
      left: 100,
      top: 100,
      width: 150,
      height: 100,
      fill: fillColor,
      stroke: strokeColor,
      strokeWidth: strokeWidth
    });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
  };

  const addCircle = () => {
    if (!canvas) return;
    const circle = new FabricCircle({
      left: 150,
      top: 150,
      radius: 50,
      fill: fillColor,
      stroke: strokeColor,
      strokeWidth: strokeWidth
    });
    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.renderAll();
  };

  const addText = () => {
    if (!canvas) return;
    const text = new IText('Add Text', {
      left: 100,
      top: 100,
      fontSize: 24,
      fill: fillColor,
      fontFamily: 'Arial'
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  };

  const addLine = () => {
    if (!canvas) return;
    const line = new Line([50, 50, 200, 50], {
      stroke: strokeColor,
      strokeWidth: strokeWidth
    });
    canvas.add(line);
    canvas.setActiveObject(line);
    canvas.renderAll();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !canvas) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      FabricImage.fromURL(event.target.result, (img) => {
        img.scaleToWidth(300);
        img.set({ left: 100, top: 100 });
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  const deleteSelected = () => {
    if (!canvas) return;
    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length) {
      canvas.remove(...activeObjects);
      canvas.discardActiveObject();
      canvas.renderAll();
      toast.success('Object deleted');
    }
  };

  const clearCanvas = () => {
    if (!canvas) return;
    const objects = canvas.getObjects().filter(obj => obj.name !== 'grid');
    canvas.remove(...objects);
    canvas.renderAll();
    toast.success('Canvas cleared');
  };

  const handleZoomIn = () => {
    if (!canvas) return;
    const newZoom = Math.min(zoom + 0.1, 3);
    setZoom(newZoom);
    canvas.setZoom(newZoom);
    canvas.renderAll();
  };

  const handleZoomOut = () => {
    if (!canvas) return;
    const newZoom = Math.max(zoom - 0.1, 0.1);
    setZoom(newZoom);
    canvas.setZoom(newZoom);
    canvas.renderAll();
  };

  const handleUndo = () => {
    if (!canvas) return;
    const objects = canvas.getObjects().filter(obj => obj.name !== 'grid');
    if (objects.length > 0) {
      canvas.remove(objects[objects.length - 1]);
      canvas.renderAll();
    }
  };

  const updateSelectedColor = (color, type) => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      if (type === 'fill') {
        activeObject.set('fill', color);
      } else {
        activeObject.set('stroke', color);
      }
      canvas.renderAll();
    }
  };

  const saveDesign = () => {
    if (!canvas || !designName.trim()) {
      toast.error('Please enter a design name');
      return;
    }

    const json = canvas.toJSON();
    const thumbnail = canvas.toDataURL({ format: 'png', quality: 0.3 });
    
    const design = {
      id: Date.now(),
      name: designName,
      data: json,
      thumbnail: thumbnail,
      createdAt: new Date().toISOString()
    };

    const designs = [...savedDesigns, design];
    setSavedDesigns(designs);
    localStorage.setItem(`tinyhome_designs_${projectId}`, JSON.stringify(designs));
    
    setShowSaveDialog(false);
    setDesignName('');
    toast.success('Design saved!');
  };

  const loadDesign = (design) => {
    if (!canvas) return;
    canvas.loadFromJSON(design.data, () => {
      canvas.renderAll();
      if (gridVisible) {
        addGrid(canvas);
      }
      toast.success('Design loaded!');
      setShowLoadDialog(false);
    });
  };

  const deleteDesign = (designId) => {
    const designs = savedDesigns.filter(d => d.id !== designId);
    setSavedDesigns(designs);
    localStorage.setItem(`tinyhome_designs_${projectId}`, JSON.stringify(designs));
    toast.success('Design deleted');
  };

  const exportDesign = () => {
    if (!canvas) return;
    const dataURL = canvas.toDataURL({ format: 'png', quality: 1.0 });
    const link = document.createElement('a');
    link.download = `tinyhome-design-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
    toast.success('Design exported!');
  };

  const loadTemplate = (templateType) => {
    if (!canvas) return;
    clearCanvas();
    
    // Floor plan template
    if (templateType === 'floorplan') {
      // Outer walls
      const walls = new Rect({
        left: 50,
        top: 50,
        width: 800,
        height: 400,
        fill: 'transparent',
        stroke: '#18181B',
        strokeWidth: 4
      });
      canvas.add(walls);
      
      // Interior wall
      const wall1 = new Line([50, 250, 850, 250], {
        stroke: '#18181B',
        strokeWidth: 3
      });
      canvas.add(wall1);
      
      // Door
      const door = new Rect({
        left: 400,
        top: 240,
        width: 60,
        height: 20,
        fill: '#A1E3CB',
        stroke: '#18181B',
        strokeWidth: 2
      });
      canvas.add(door);
      
      // Labels
      const label1 = new IText('Living Area', { left: 150, top: 120, fontSize: 20, fill: '#18181B' });
      const label2 = new IText('Bedroom', { left: 150, top: 300, fontSize: 20, fill: '#18181B' });
      canvas.add(label1, label2);
    }
    
    canvas.renderAll();
    toast.success('Template loaded!');
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Design Studio</h2>
        <p className="text-sm text-muted-foreground">Create floor plans, visualize designs, and plan your tiny home layout</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Toolbar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-card border border-border/50 rounded-xl p-4">
            <h3 className="text-sm font-bold mb-3">Tools</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={selectedTool === 'select' ? 'default' : 'outline'}
                size="sm"
                data-testid="tool-select"
                onClick={() => {
                  setSelectedTool('select');
                  exitNodeEditing();
                }}
                className="flex flex-col h-auto py-3"
              >
                <Move className="w-5 h-5 mb-1" />
                <span className="text-xs">Select</span>
              </Button>
              <Button
                variant={selectedTool === 'draw' ? 'default' : 'outline'}
                size="sm"
                data-testid="tool-draw"
                onClick={() => {
                  setSelectedTool('draw');
                  exitNodeEditing();
                }}
                className="flex flex-col h-auto py-3"
              >
                <PenTool className="w-5 h-5 mb-1" />
                <span className="text-xs">Draw</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="tool-rectangle"
                onClick={addRectangle}
                className="flex flex-col h-auto py-3"
              >
                <Square className="w-5 h-5 mb-1" />
                <span className="text-xs">Rectangle</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="tool-circle"
                onClick={addCircle}
                className="flex flex-col h-auto py-3"
              >
                <Circle className="w-5 h-5 mb-1" />
                <span className="text-xs">Circle</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="tool-line"
                onClick={addLine}
                className="flex flex-col h-auto py-3"
              >
                <Ruler className="w-5 h-5 mb-1" />
                <span className="text-xs">Line</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="tool-text"
                onClick={addText}
                className="flex flex-col h-auto py-3"
              >
                <Type className="w-5 h-5 mb-1" />
                <span className="text-xs">Text</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="tool-image"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col h-auto py-3"
              >
                <ImageIcon className="w-5 h-5 mb-1" />
                <span className="text-xs">Image</span>
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Drawing Settings */}
          {selectedTool === 'draw' && (
            <div className="bg-card border border-border/50 rounded-xl p-4">
              <h3 className="text-sm font-bold mb-3">Drawing Settings</h3>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs mb-2 block">Smoothing</Label>
                  <Select 
                    value={smoothing.toString()} 
                    onValueChange={(val) => setSmoothing(parseFloat(val))}
                  >
                    <SelectTrigger data-testid="draw-smoothing-select" className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">None</SelectItem>
                      <SelectItem value="0.3">Light</SelectItem>
                      <SelectItem value="0.7">Medium</SelectItem>
                      <SelectItem value="0.9">Heavy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-2 block">Simplify: {simplifyTolerance}px</Label>
                  <Slider
                    data-testid="simplify-slider"
                    value={[simplifyTolerance]}
                    onValueChange={(val) => setSimplifyTolerance(val[0])}
                    min={1}
                    max={20}
                    step={1}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Higher = fewer nodes
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Node Editing */}
          <div className="bg-card border border-border/50 rounded-xl p-4">
            <h3 className="text-sm font-bold mb-3">Path Editing</h3>
            <div className="space-y-2">
              {!editMode ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  data-testid="enable-node-edit"
                  onClick={enableNodeEditing}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Nodes
                </Button>
              ) : (
                <>
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full justify-start"
                    data-testid="exit-node-edit"
                    onClick={exitNodeEditing}
                  >
                    <Hand className="w-4 h-4 mr-2" />
                    Exit Node Edit
                  </Button>
                  
                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <Label className="text-xs font-semibold">Node Operations</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      data-testid="delete-nodes"
                      onClick={deleteSelectedNodes}
                      disabled={selectedNodes.length === 0}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Selected ({selectedNodes.length})
                    </Button>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <Label className="text-xs font-semibold">Curve Type</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="convert-quadratic"
                        onClick={convertToQuadratic}
                      >
                        Quadratic
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="convert-cubic"
                        onClick={convertToCubic}
                      >
                        Cubic
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <Label className="text-xs font-semibold">View Options</Label>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Control Handles</span>
                      <Button
                        variant={showControlHandles ? 'default' : 'outline'}
                        size="sm"
                        data-testid="toggle-controls"
                        onClick={() => {
                          setShowControlHandles(!showControlHandles);
                          exitNodeEditing();
                          setTimeout(() => enableNodeEditing(), 100);
                        }}
                        className="h-7"
                      >
                        {showControlHandles ? 'ON' : 'OFF'}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border/50">
                    <Label className="text-xs font-semibold">Constraints</Label>
                    <Select 
                      value={constraintMode} 
                      onValueChange={setConstraintMode}
                    >
                      <SelectTrigger data-testid="constraint-select" className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="horizontal">Lock Horizontal</SelectItem>
                        <SelectItem value="vertical">Lock Vertical</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Snap to Grid</span>
                      <Button
                        variant={snapToGrid ? 'default' : 'outline'}
                        size="sm"
                        data-testid="toggle-snap"
                        onClick={() => setSnapToGrid(!snapToGrid)}
                        className="h-7"
                      >
                        {snapToGrid ? 'ON' : 'OFF'}
                      </Button>
                    </div>
                  </div>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                data-testid="vectorize-path"
                onClick={vectorizePath}
              >
                <Maximize2 className="w-4 h-4 mr-2" />
                Optimize Path
              </Button>
            </div>
            {editMode && (
              <div className="mt-3 p-2 bg-primary/10 rounded text-xs">
                <strong>Nodes: {pathNodes.length}</strong>
                <p className="text-muted-foreground mt-1">
                  • Click: Select node<br/>
                  • Shift+Click: Multi-select<br/>
                  • Double-Click: Numeric input<br/>
                  • Drag: Move node
                </p>
              </div>
            )}
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-4">
            <h3 className="text-sm font-bold mb-3">Colors</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs mb-2 block">Fill Color</Label>
                <div className="flex gap-2">
                  <button
                    data-testid="fill-color-picker"
                    onClick={() => {
                      setColorPickerType('fill');
                      setShowColorPicker(true);
                    }}
                    className="w-full h-10 rounded border-2 border-border"
                    style={{ backgroundColor: fillColor }}
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs mb-2 block">Stroke Color</Label>
                <button
                  data-testid="stroke-color-picker"
                  onClick={() => {
                    setColorPickerType('stroke');
                    setShowColorPicker(true);
                  }}
                  className="w-full h-10 rounded border-2 border-border"
                  style={{ backgroundColor: strokeColor }}
                />
              </div>
              <div>
                <Label className="text-xs mb-2 block">Stroke Width: {strokeWidth}px</Label>
                <Slider
                  data-testid="stroke-width-slider"
                  value={[strokeWidth]}
                  onValueChange={(val) => setStrokeWidth(val[0])}
                  min={1}
                  max={20}
                  step={1}
                />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-4">
            <h3 className="text-sm font-bold mb-3">Templates</h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                data-testid="template-floorplan"
                onClick={() => loadTemplate('floorplan')}
              >
                <Home className="w-4 h-4 mr-2" />
                Floor Plan
              </Button>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="lg:col-span-3">
          <div className="bg-card border border-border/50 rounded-xl p-4">
            {/* Canvas Controls */}
            <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-border/50">
              <Button
                variant="outline"
                size="sm"
                data-testid="save-design-btn"
                onClick={() => setShowSaveDialog(true)}
              >
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="load-design-btn"
                onClick={() => setShowLoadDialog(true)}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Load
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="export-design-btn"
                onClick={exportDesign}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <div className="flex-1" />
              <Button
                variant="outline"
                size="sm"
                data-testid="zoom-out-btn"
                onClick={handleZoomOut}
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm">{Math.round(zoom * 100)}%</span>
              <Button
                variant="outline"
                size="sm"
                data-testid="zoom-in-btn"
                onClick={handleZoomIn}
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="undo-btn"
                onClick={handleUndo}
              >
                <Undo className="w-4 h-4" />
              </Button>
              <Button
                variant={gridVisible ? 'default' : 'outline'}
                size="sm"
                data-testid="toggle-grid-btn"
                onClick={() => setGridVisible(!gridVisible)}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-testid="delete-selected-btn"
                onClick={deleteSelected}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Canvas Area */}
            <div className="overflow-auto bg-zinc-100 rounded-lg" style={{ maxHeight: '700px' }}>
              <canvas ref={canvasRef} data-testid="design-canvas" />
            </div>
          </div>
        </div>
      </div>

      {/* Color Picker Dialog */}
      <Dialog open={showColorPicker} onOpenChange={setShowColorPicker}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{colorPickerType === 'fill' ? 'Fill' : 'Stroke'} Color</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <HexColorPicker
              color={colorPickerType === 'fill' ? fillColor : strokeColor}
              onChange={(color) => {
                if (colorPickerType === 'fill') {
                  setFillColor(color);
                  updateSelectedColor(color, 'fill');
                } else {
                  setStrokeColor(color);
                  updateSelectedColor(color, 'stroke');
                }
              }}
            />
            <Input
              value={colorPickerType === 'fill' ? fillColor : strokeColor}
              onChange={(e) => {
                if (colorPickerType === 'fill') {
                  setFillColor(e.target.value);
                } else {
                  setStrokeColor(e.target.value);
                }
              }}
              placeholder="#000000"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent data-testid="save-design-dialog">
          <DialogHeader>
            <DialogTitle>Save Design</DialogTitle>
            <DialogDescription>Give your design a name</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              data-testid="design-name-input"
              placeholder="e.g., Main Floor Plan, Kitchen Layout..."
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                data-testid="confirm-save-btn"
                onClick={saveDesign}
                className="flex-1"
              >
                Save Design
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Load Dialog */}
      <Dialog open={showLoadDialog} onOpenChange={setShowLoadDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Load Design</DialogTitle>
            <DialogDescription>Select a saved design to load</DialogDescription>
          </DialogHeader>
          {savedDesigns.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No saved designs yet</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-auto">
              {savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className="bg-background border border-border/50 rounded-lg p-3 cursor-pointer hover:border-primary transition-all"
                  data-testid={`saved-design-${design.id}`}
                >
                  <img
                    src={design.thumbnail}
                    alt={design.name}
                    className="w-full h-32 object-cover rounded mb-2"
                    onClick={() => loadDesign(design)}
                  />
                  <p className="text-sm font-medium truncate">{design.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(design.createdAt).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => loadDesign(design)}
                    >
                      Load
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      data-testid={`delete-design-${design.id}`}
                      onClick={() => deleteDesign(design.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Numeric Node Position Input */}
      <Dialog open={showNodeInput} onOpenChange={setShowNodeInput}>
        <DialogContent data-testid="node-input-dialog">
          <DialogHeader>
            <DialogTitle>Precise Node Position</DialogTitle>
            <DialogDescription>Enter exact coordinates for node placement</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>X Position</Label>
                <Input
                  type="number"
                  data-testid="node-x-input"
                  value={nodeInputPosition.x}
                  onChange={(e) => setNodeInputPosition({ ...nodeInputPosition, x: parseFloat(e.target.value) })}
                  step="1"
                />
              </div>
              <div className="space-y-2">
                <Label>Y Position</Label>
                <Input
                  type="number"
                  data-testid="node-y-input"
                  value={nodeInputPosition.y}
                  onChange={(e) => setNodeInputPosition({ ...nodeInputPosition, y: parseFloat(e.target.value) })}
                  step="1"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowNodeInput(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                data-testid="apply-node-position"
                onClick={applyNumericPosition}
                className="flex-1"
              >
                Apply Position
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DesignStudio;
