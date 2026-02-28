import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TimelinePage = ({ projectId }) => {
  const [milestones, setMilestones] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    color: '#A1E3CB'
  });

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [milestonesRes, tasksRes] = await Promise.all([
        axios.get(`${API}/milestones?project_id=${projectId}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/tasks?project_id=${projectId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setMilestones(milestonesRes.data);
      setTasks(tasksRes.data.filter(t => t.due_date));
    } catch (error) {
      toast.error('Failed to load timeline data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/milestones`, {
        ...formData,
        project_id: projectId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Milestone created!');
      setShowDialog(false);
      setFormData({ title: '', description: '', date: '', color: '#A1E3CB' });
      loadData();
    } catch (error) {
      toast.error('Failed to create milestone');
    }
  };

  const handleDelete = async (milestoneId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/milestones/${milestoneId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Milestone deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete milestone');
    }
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getMilestonesForDay = (day) => {
    return milestones.filter(m => isSameDay(parseISO(m.date), day));
  };

  const getTasksForDay = (day) => {
    return tasks.filter(t => isSameDay(parseISO(t.due_date), day));
  };

  const colorPresets = [
    { name: 'Mint', value: '#A1E3CB' },
    { name: 'Sky', value: '#BAE6FD' },
    { name: 'Amber', value: '#FDE68A' },
    { name: 'Rose', value: '#FDA4AF' },
    { name: 'Violet', value: '#DDD6FE' }
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold">Build Timeline</h2>
          <p className="text-sm text-muted-foreground">Construction phases and key milestones</p>
        </div>
        <Button data-testid="add-milestone-btn" onClick={() => setShowDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Phase
        </Button>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <Button 
            variant="outline" 
            data-testid="prev-month-btn"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
          >
            Previous
          </Button>
          <h3 className="text-xl font-bold" data-testid="current-month">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <Button 
            variant="outline" 
            data-testid="next-month-btn"
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
          >
            Next
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: monthStart.getDay() }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {daysInMonth.map((day, index) => {
            const dayMilestones = getMilestonesForDay(day);
            const dayTasks = getTasksForDay(day);
            const hasItems = dayMilestones.length > 0 || dayTasks.length > 0;

            return (
              <motion.div
                key={day.toISOString()}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.01 }}
                className={`aspect-square border border-border/50 rounded-lg p-2 hover:bg-accent/50 transition-colors ${
                  hasItems ? 'bg-primary/5' : ''
                }`}
                data-testid={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
              >
                <div className="text-xs font-semibold mb-1">{format(day, 'd')}</div>
                <div className="space-y-0.5">
                  {dayMilestones.map(milestone => (
                    <div
                      key={milestone.id}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: milestone.color }}
                      title={milestone.title}
                      data-testid={`milestone-indicator-${milestone.id}`}
                    />
                  ))}
                  {dayTasks.map(task => (
                    <div
                      key={task.id}
                      className="w-2 h-2 rounded"
                      style={{ backgroundColor: '#BAE6FD' }}
                      title={task.title}
                    />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6">
        <h3 className="text-lg font-bold mb-4">Build Phases List</h3>
        {milestones.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No construction phases yet</p>
        ) : (
          <div className="space-y-3" data-testid="milestones-list">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:bg-accent/50 transition-colors"
                data-testid={`milestone-item-${milestone.id}`}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full rotate-45"
                    style={{ backgroundColor: milestone.color }}
                  />
                  <div>
                    <h4 className="font-semibold" data-testid={`milestone-title-${milestone.id}`}>{milestone.title}</h4>
                    {milestone.description && (
                      <p className="text-xs text-muted-foreground">{milestone.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{milestone.date}</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    data-testid={`delete-milestone-${milestone.id}`}
                    onClick={() => handleDelete(milestone.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent data-testid="milestone-dialog">
          <DialogHeader>
            <DialogTitle>Create Build Phase</DialogTitle>
            <DialogDescription>Add a new construction phase or milestone to your timeline</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                data-testid="milestone-title-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                data-testid="milestone-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Date *</Label>
              <Input
                data-testid="milestone-date-input"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 mb-2">
                {colorPresets.map(preset => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: preset.value })}
                    className={`w-8 h-8 rounded border-2 transition-all ${
                      formData.color === preset.value ? 'border-primary ring-2 ring-primary/20' : 'border-border/50'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  />
                ))}
              </div>
              <Input
                data-testid="milestone-color-input"
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" data-testid="save-milestone-btn">
                Create Milestone
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TimelinePage;