import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Plus, Trash2, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AgendaTab = ({ projectId }) => {
  const [agendas, setAgendas] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_date: '',
    scheduled_time: '',
    type: 'meeting'
  });

  useEffect(() => {
    loadAgendas();
  }, [projectId]);

  const loadAgendas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/agendas?project_id=${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAgendas(response.data);
    } catch (error) {
      toast.error('Failed to load agendas');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/agendas`, {
        ...formData,
        project_id: projectId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Agenda item created!');
      setShowDialog(false);
      setFormData({ title: '', description: '', scheduled_date: '', scheduled_time: '', type: 'meeting' });
      loadAgendas();
    } catch (error) {
      toast.error('Failed to create agenda item');
    }
  };

  const handleDelete = async (agendaId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/agendas/${agendaId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Agenda item deleted');
      loadAgendas();
    } catch (error) {
      toast.error('Failed to delete agenda item');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'meeting': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'deadline': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'review': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'event': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const sortedAgendas = [...agendas].sort((a, b) => {
    const dateA = new Date(a.scheduled_date + (a.scheduled_time ? ` ${a.scheduled_time}` : ''));
    const dateB = new Date(b.scheduled_date + (b.scheduled_time ? ` ${b.scheduled_time}` : ''));
    return dateA - dateB;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Agenda</h2>
          <p className="text-sm text-muted-foreground">Schedule meetings and deadlines</p>
        </div>
        <Button data-testid="add-agenda-btn" onClick={() => setShowDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Item
        </Button>
      </div>

      {agendas.length === 0 ? (
        <div className="bg-card border border-border/50 rounded-xl p-12 text-center">
          <Clock className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No agenda items yet</h3>
          <p className="text-muted-foreground mb-6">Start planning by adding meetings, deadlines, and events</p>
          <Button data-testid="add-first-agenda-btn" onClick={() => setShowDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add First Item
          </Button>
        </div>
      ) : (
        <div className="space-y-4" data-testid="agenda-list">
          {sortedAgendas.map((agenda, index) => (
            <motion.div
              key={agenda.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card border border-border/50 rounded-xl p-6 hover:shadow-md transition-all"
              data-testid={`agenda-item-${agenda.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-xs px-3 py-1 rounded-full border ${getTypeColor(agenda.type)}`}>
                      {agenda.type}
                    </span>
                    <h3 className="text-lg font-bold" data-testid={`agenda-title-${agenda.id}`}>{agenda.title}</h3>
                  </div>
                  {agenda.description && (
                    <p className="text-sm text-muted-foreground mb-3">{agenda.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{agenda.scheduled_date}</span>
                    </div>
                    {agenda.scheduled_time && (
                      <span>{agenda.scheduled_time}</span>
                    )}
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid={`delete-agenda-${agenda.id}`}
                  onClick={() => handleDelete(agenda.id)}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent data-testid="agenda-dialog">
          <DialogHeader>
            <DialogTitle>Create Agenda Item</DialogTitle>
            <DialogDescription>Schedule a meeting, deadline, or event for your project</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                data-testid="agenda-title-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                data-testid="agenda-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                <SelectTrigger data-testid="agenda-type-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input
                  data-testid="agenda-date-input"
                  type="date"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Time (optional)</Label>
                <Input
                  data-testid="agenda-time-input"
                  type="time"
                  value={formData.scheduled_time}
                  onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" data-testid="save-agenda-btn">
                Create Item
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgendaTab;