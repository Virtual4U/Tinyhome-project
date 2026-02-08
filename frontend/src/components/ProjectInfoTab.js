import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Edit, Save, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProjectInfoTab = ({ project, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    status: project?.status || 'active',
    start_date: project?.start_date || '',
    end_date: project?.end_date || '',
    color: project?.color || '#E4E4E7'
  });

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/projects/${project.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Project updated!');
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update project');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: project?.name || '',
      description: project?.description || '',
      status: project?.status || 'active',
      start_date: project?.start_date || '',
      end_date: project?.end_date || '',
      color: project?.color || '#E4E4E7'
    });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Project Information</h2>
          <p className="text-sm text-muted-foreground">View and edit project details</p>
        </div>
        {!isEditing ? (
          <Button data-testid="edit-project-btn" onClick={() => setIsEditing(true)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" data-testid="cancel-edit-btn" onClick={handleCancel}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button data-testid="save-project-btn" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-card border border-border/50 rounded-xl p-8"
      >
        {isEditing ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Project Name *</Label>
              <Input
                data-testid="edit-project-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                data-testid="edit-project-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  data-testid="edit-project-start-date-input"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  data-testid="edit-project-end-date-input"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                <SelectTrigger data-testid="edit-project-status-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Project Color</Label>
              <div className="flex gap-3">
                <input
                  type="color"
                  data-testid="edit-project-color-picker"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="h-10 w-20 rounded border border-border/50 cursor-pointer"
                />
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-4 h-12 rounded-full" style={{ backgroundColor: project?.color }} />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Project Name</p>
                  <h3 className="text-2xl font-bold" data-testid="project-info-name">{project?.name}</h3>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Description</p>
              <p className="text-base leading-relaxed" data-testid="project-info-description">
                {project?.description || 'No description provided'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Status</p>
                <p className="text-base font-semibold" data-testid="project-info-status">{project?.status}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Color</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded border border-border/50" style={{ backgroundColor: project?.color }} />
                  <span className="text-sm font-mono">{project?.color}</span>
                </div>
              </div>
            </div>

            {(project?.start_date || project?.end_date) && (
              <div className="grid grid-cols-2 gap-6">
                {project?.start_date && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Start Date</p>
                    <p className="text-base" data-testid="project-info-start-date">{project.start_date}</p>
                  </div>
                )}
                {project?.end_date && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">End Date</p>
                    <p className="text-base" data-testid="project-info-end-date">{project.end_date}</p>
                  </div>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-border/50">
              <p className="text-xs text-muted-foreground">Created on {new Date(project?.created_at).toLocaleDateString()}</p>
              <p className="text-xs text-muted-foreground">Last updated {new Date(project?.updated_at).toLocaleDateString()}</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ProjectInfoTab;