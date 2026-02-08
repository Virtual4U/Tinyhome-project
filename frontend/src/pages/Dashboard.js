import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Plus, Settings as SettingsIcon, LogOut, FolderKanban, CheckSquare, Calendar, Target } from 'lucide-react';
import CreateProjectDialog from '../components/CreateProjectDialog';
import ProjectCard from '../components/ProjectCard';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ tasks: 0, milestones: 0, agendas: 0 });
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [projectsRes, tasksRes, milestonesRes, agendasRes] = await Promise.all([
        axios.get(`${API}/projects`, { headers }),
        axios.get(`${API}/tasks`, { headers }),
        axios.get(`${API}/milestones`, { headers }),
        axios.get(`${API}/agendas`, { headers })
      ]);

      setProjects(projectsRes.data);
      setStats({
        tasks: tasksRes.data.length,
        milestones: milestonesRes.data.length,
        agendas: agendasRes.data.length
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 glass-effect sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Flux Architect</h1>
            <p className="text-xs text-muted-foreground tracking-widest uppercase mt-0.5">Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">Welcome, {user?.name}</span>
            <Button variant="ghost" size="icon" data-testid="settings-nav-btn" onClick={() => navigate('/settings')}>
              <SettingsIcon className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" data-testid="logout-btn" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card border border-border/50 rounded-xl p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <CheckSquare className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Tasks</span>
              </div>
              <p className="text-3xl font-bold" data-testid="tasks-count">{stats.tasks}</p>
            </div>
            
            <div className="bg-card border border-border/50 rounded-xl p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Milestones</span>
              </div>
              <p className="text-3xl font-bold" data-testid="milestones-count">{stats.milestones}</p>
            </div>
            
            <div className="bg-card border border-border/50 rounded-xl p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">Agendas</span>
              </div>
              <p className="text-3xl font-bold" data-testid="agendas-count">{stats.agendas}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
              <p className="text-muted-foreground mt-1">Manage your workspace</p>
            </div>
            <Button data-testid="create-project-btn" onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 bg-card border border-border/50 rounded-xl"
            >
              <FolderKanban className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
              <p className="text-muted-foreground mb-6">Create your first project to get started</p>
              <Button data-testid="create-first-project-btn" onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Project
              </Button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProjectCard project={project} onUpdate={loadData} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <CreateProjectDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreated={loadData}
      />
    </div>
  );
};

export default Dashboard;