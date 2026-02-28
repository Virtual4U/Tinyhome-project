import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { FolderKanban } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProjectSetup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    color: '#DDD6FE'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/projects`, {
        ...formData,
        status: 'active'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      localStorage.setItem('activeProjectId', response.data.id);
      toast.success('Project created successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="bg-card border border-border/50 rounded-xl p-8 shadow-xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              <FolderKanban className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Create Your Tiny Home Build</h1>
            <p className="text-muted-foreground">Set up your construction project details</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="project-name">Build Name *</Label>
              <Input
                id="project-name"
                data-testid="setup-project-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Modern Tiny Home on Wheels"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-description">Build Description</Label>
              <Textarea
                id="project-description"
                data-testid="setup-project-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your tiny home vision, size, features, location..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Construction Start</Label>
                <Input
                  id="start-date"
                  data-testid="setup-start-date-input"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">Target Completion</Label>
                <Input
                  id="end-date"
                  data-testid="setup-end-date-input"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-color">Theme Color</Label>
              <div className="flex gap-3">
                <input
                  type="color"
                  id="project-color"
                  data-testid="setup-color-picker"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="h-10 w-20 rounded border border-border/50 cursor-pointer"
                />
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#DDD6FE"
                  className="flex-1"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              data-testid="setup-create-btn"
              className="w-full" 
              disabled={loading}
            >
              {loading ? 'Starting Build...' : 'Start Your Build'}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectSetup;