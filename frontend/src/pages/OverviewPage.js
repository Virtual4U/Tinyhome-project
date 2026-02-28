import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckSquare, Calendar, Target, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { Progress } from '../components/ui/progress';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OverviewPage = ({ projectId }) => {
  const [stats, setStats] = useState({
    tasks: { total: 0, completed: 0, inProgress: 0, todo: 0 },
    milestones: { total: 0, upcoming: 0 },
    agendas: { total: 0, thisWeek: 0 }
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (projectId) {
      loadOverview();
    }
  }, [projectId]);

  const loadOverview = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [tasksRes, milestonesRes, agendasRes] = await Promise.all([
        axios.get(`${API}/tasks?project_id=${projectId}`, { headers }),
        axios.get(`${API}/milestones?project_id=${projectId}`, { headers }),
        axios.get(`${API}/agendas?project_id=${projectId}`, { headers })
      ]);

      const tasks = tasksRes.data;
      const milestones = milestonesRes.data;
      const agendas = agendasRes.data;

      const now = new Date();
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      setStats({
        tasks: {
          total: tasks.length,
          completed: tasks.filter(t => t.status === 'completed').length,
          inProgress: tasks.filter(t => t.status === 'in-progress').length,
          todo: tasks.filter(t => t.status === 'todo').length
        },
        milestones: {
          total: milestones.length,
          upcoming: milestones.filter(m => new Date(m.date) > now).length
        },
        agendas: {
          total: agendas.length,
          thisWeek: agendas.filter(a => {
            const agendaDate = new Date(a.scheduled_date);
            return agendaDate >= now && agendaDate <= weekFromNow;
          }).length
        }
      });

      const activity = [
        ...tasks.slice(-5).map(t => ({ type: 'task', title: t.title, date: t.created_at })),
        ...milestones.slice(-5).map(m => ({ type: 'milestone', title: m.title, date: m.created_at })),
        ...agendas.slice(-5).map(a => ({ type: 'agenda', title: a.title, date: a.created_at }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);

      setRecentActivity(activity);
    } catch (error) {
      toast.error('Failed to load overview');
    } finally {
      setLoading(false);
    }
  };

  const completionRate = stats.tasks.total > 0 
    ? Math.round((stats.tasks.completed / stats.tasks.total) * 100) 
    : 0;

  if (loading) {
    return <div className="text-center py-12"><p className="text-muted-foreground">Loading overview...</p></div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Build Overview</h2>
        <p className="text-sm text-muted-foreground">Track construction progress and key metrics</p>
      </div>

      <div className="grid gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CheckSquare className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Construction Tasks</span>
            </div>
            <p className="text-4xl font-bold mb-2" data-testid="total-tasks">{stats.tasks.total}</p>
            <p className="text-sm text-muted-foreground">
              {stats.tasks.completed} completed, {stats.tasks.inProgress} in progress
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Completion</span>
            </div>
            <p className="text-4xl font-bold mb-2" data-testid="completion-rate">{completionRate}%</p>
            <Progress value={completionRate} className="h-2" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Build Phases</span>
            </div>
            <p className="text-4xl font-bold mb-2" data-testid="total-milestones">{stats.milestones.total}</p>
            <p className="text-sm text-muted-foreground">{stats.milestones.upcoming} upcoming</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Scheduled Items</span>
            </div>
            <p className="text-4xl font-bold mb-2" data-testid="total-agendas">{stats.agendas.total}</p>
            <p className="text-sm text-muted-foreground">{stats.agendas.thisWeek} this week</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Activity
            </h3>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>
            ) : (
              <div className="space-y-3" data-testid="recent-activity-list">
                {recentActivity.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full ${
                      item.type === 'task' ? 'bg-blue-500' :
                      item.type === 'milestone' ? 'bg-green-500' :
                      'bg-purple-500'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Task Breakdown
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">To Do</span>
                  <span className="text-sm font-semibold">{stats.tasks.todo}</span>
                </div>
                <Progress value={stats.tasks.total > 0 ? (stats.tasks.todo / stats.tasks.total) * 100 : 0} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">In Progress</span>
                  <span className="text-sm font-semibold">{stats.tasks.inProgress}</span>
                </div>
                <Progress value={stats.tasks.total > 0 ? (stats.tasks.inProgress / stats.tasks.total) * 100 : 0} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Completed</span>
                  <span className="text-sm font-semibold">{stats.tasks.completed}</span>
                </div>
                <Progress value={stats.tasks.total > 0 ? (stats.tasks.completed / stats.tasks.total) * 100 : 0} className="h-2" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;