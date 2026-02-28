import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Edit, Save, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DetailsPage = ({ project, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    status: project?.status || 'active',
    start_date: project?.start_date || '',
    end_date: project?.end_date || '',
    color: project?.color || '#DDD6FE'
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
      color: project?.color || '#DDD6FE'
    });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold">Build Details</h2>
          <p className="text-sm text-muted-foreground">Manage your tiny home construction information</p>
        </div>
        {!isEditing ? (
          <Button data-testid="edit-details-btn" onClick={() => setIsEditing(true)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" data-testid="cancel-details-btn" onClick={handleCancel}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button data-testid="save-details-btn" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid gap-6"
      >
        {isEditing ? (
          <div className="bg-card border border-border/50 rounded-xl p-8 space-y-6">
            <div className="space-y-2">
              <Label>Build Name *</Label>
              <Input
                data-testid="edit-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Build Description</Label>
              <Textarea
                data-testid="edit-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={6}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Construction Start</Label>
                <Input
                  data-testid="edit-start-date-input"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Target Completion</Label>
                <Input
                  data-testid="edit-end-date-input"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Build Status</Label>
              <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                <SelectTrigger data-testid="edit-status-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">In Progress</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Theme Color</Label>
              <div className="flex gap-3">
                <input
                  type="color"
                  data-testid="edit-color-picker"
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
          <div className="grid gap-6">
            <div className="bg-card border border-border/50 rounded-xl p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-2 h-20 rounded-full" style={{ backgroundColor: project?.color }} />
                <div className="flex-1">
                  <h3 className="text-3xl font-bold mb-2" data-testid="project-name">{project?.name}</h3>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm px-3 py-1 rounded-full ${
                      project?.status === 'active' ? 'bg-green-500/20 text-green-400' :
                      project?.status === 'on-hold' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {project?.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Description</p>
                  <p className="text-base leading-relaxed" data-testid="project-description">
                    {project?.description || 'No description provided'}
                  </p>
                </div>

                {(project?.start_date || project?.end_date) && (
                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border/50">
                    {project?.start_date && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Start Date</p>
                        <p className="text-lg font-semibold" data-testid="project-start">{project.start_date}</p>
                      </div>
                    )}
                    {project?.end_date && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Target End Date</p>
                        <p className="text-lg font-semibold" data-testid="project-end">{project.end_date}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-6 border-t border-border/50 text-xs text-muted-foreground">
                  <p>Created on {new Date(project?.created_at).toLocaleDateString()}</p>
                  <p>Last updated {new Date(project?.updated_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DetailsPage;