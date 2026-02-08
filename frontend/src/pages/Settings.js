import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import { ArrowLeft, Palette, Square, Type } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const Settings = () => {
  const navigate = useNavigate();
  const { theme, updateTheme } = useTheme();
  const [localTheme, setLocalTheme] = useState({
    primary_color: '#DDD6FE',
    border_radius: 12,
    font_heading: 'Manrope'
  });

  useEffect(() => {
    setLocalTheme(theme);
  }, [theme]);

  const handleSave = async () => {
    await updateTheme(localTheme);
    toast.success('Theme updated successfully!');
  };

  const colorPresets = [
    { name: 'Violet', value: '#DDD6FE' },
    { name: 'Mint', value: '#A1E3CB' },
    { name: 'Sky', value: '#BAE6FD' },
    { name: 'Amber', value: '#FDE68A' },
    { name: 'Rose', value: '#FDA4AF' },
    { name: 'Zinc', value: '#E4E4E7' },
    { name: 'Emerald', value: '#A7F3D0' },
    { name: 'Orange', value: '#FED7AA' }
  ];

  const fontOptions = [
    { name: 'Manrope', value: 'Manrope' },
    { name: 'DM Sans', value: 'DM Sans' },
    { name: 'Inter', value: 'Inter' },
    { name: 'Work Sans', value: 'Work Sans' },
    { name: 'Poppins', value: 'Poppins' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 glass-effect sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              data-testid="back-from-settings-btn"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
              <p className="text-xs text-muted-foreground tracking-widest uppercase mt-0.5">Customize Your Experience</p>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="bg-card border border-border/50 rounded-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Palette className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Theme Customization</h2>
                <p className="text-sm text-muted-foreground">Personalize your workspace</p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <Label className="flex items-center gap-2 mb-4">
                  <Square className="w-4 h-4" />
                  Primary Color
                </Label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-4">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      data-testid={`color-preset-${preset.name.toLowerCase()}`}
                      onClick={() => setLocalTheme({ ...localTheme, primary_color: preset.value })}
                      className={`h-12 rounded-lg border-2 transition-all hover:scale-105 ${
                        localTheme.primary_color === preset.value
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-border/50'
                      }`}
                      style={{ backgroundColor: preset.value }}
                      title={preset.name}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    data-testid="custom-color-picker"
                    value={localTheme.primary_color}
                    onChange={(e) => setLocalTheme({ ...localTheme, primary_color: e.target.value })}
                    className="h-10 w-20 rounded border border-border/50 cursor-pointer"
                  />
                  <input
                    type="text"
                    data-testid="color-hex-input"
                    value={localTheme.primary_color}
                    onChange={(e) => setLocalTheme({ ...localTheme, primary_color: e.target.value })}
                    className="flex-1 h-10 px-3 rounded-md border border-input bg-transparent text-sm"
                    placeholder="#E4E4E7"
                  />
                </div>
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-4">
                  <Square className="w-4 h-4" />
                  Border Radius: {localTheme.border_radius}px
                </Label>
                <Slider
                  data-testid="border-radius-slider"
                  value={[localTheme.border_radius]}
                  onValueChange={(val) => setLocalTheme({ ...localTheme, border_radius: val[0] })}
                  min={0}
                  max={24}
                  step={2}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>Sharp</span>
                  <span>Rounded</span>
                </div>
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-4">
                  <Type className="w-4 h-4" />
                  Heading Font
                </Label>
                <Select 
                  value={localTheme.font_heading} 
                  onValueChange={(val) => setLocalTheme({ ...localTheme, font_heading: val })}
                >
                  <SelectTrigger data-testid="font-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fontOptions.map((font) => (
                      <SelectItem key={font.value} value={font.value}>
                        {font.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t border-border/50">
                <h3 className="text-lg font-semibold mb-3">Preview</h3>
                <div 
                  className="p-6 rounded-xl border border-border/50 bg-card"
                  style={{ 
                    borderRadius: `${localTheme.border_radius}px`,
                    fontFamily: `${localTheme.font_heading}, sans-serif`
                  }}
                >
                  <h4 className="text-2xl font-bold mb-2" style={{ color: localTheme.primary_color }}>Sample Heading</h4>
                  <p className="text-muted-foreground">This is how your customized theme will look across the application.</p>
                  <Button 
                    className="mt-4" 
                    style={{ 
                      backgroundColor: localTheme.primary_color,
                      borderRadius: `${localTheme.border_radius}px`
                    }}
                  >
                    Sample Button
                  </Button>
                </div>
              </div>

              <Button 
                data-testid="save-theme-btn"
                onClick={handleSave} 
                className="w-full"
              >
                Save Theme
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;