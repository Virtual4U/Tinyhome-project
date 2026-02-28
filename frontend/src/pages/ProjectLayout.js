import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Info, BarChart3, Calendar, CheckSquare, FolderOpen, Settings as SettingsIcon, LogOut, Palette } from 'lucide-react';
import DetailsPage from './DetailsPage';
import OverviewPage from './OverviewPage';
import TimelinePage from './TimelinePage';
import TasksPage from './TasksPage';
import ResourcesPage from './ResourcesPage';
import DesignStudio from './DesignStudio';
import Settings from './Settings';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProjectLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProject();
  }, []);

  const loadProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const projectsRes = await axios.get(`${API}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (projectsRes.data.length === 0) {
        navigate('/setup');
        return;
      }

      const activeProject = projectsRes.data[0];
      localStorage.setItem('activeProjectId', activeProject.id);
      setProject(activeProject);
    } catch (error) {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  const getCurrentTab = () => {
    const path = location.pathname;
    if (path === '/' || path === '/details') return 'details';
    if (path === '/overview') return 'overview';
    if (path === '/timeline') return 'timeline';
    if (path === '/tasks') return 'tasks';
    if (path === '/design') return 'design';
    if (path === '/resources') return 'resources';
    if (path === '/settings') return 'settings';
    return 'details';
  };

  const handleTabChange = (value) => {
    navigate(`/${value === 'details' ? '' : value}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 glass-effect sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Tiny Home Builder</h1>
              <p className="text-xs text-muted-foreground tracking-widest uppercase mt-0.5">
                {project?.name || 'Your Build'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
              <Button 
                variant="ghost" 
                size="icon" 
                data-testid="settings-nav-btn" 
                onClick={() => navigate('/settings')}
              >
                <SettingsIcon className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" data-testid="logout-btn" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <Tabs value={getCurrentTab()} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-6 lg:grid-cols-7">
              <TabsTrigger value="details" data-testid="details-tab" className="flex items-center gap-2">
                <Info className="w-4 h-4" />
                <span className="hidden sm:inline">Details</span>
              </TabsTrigger>
              <TabsTrigger value="overview" data-testid="overview-tab" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="timeline" data-testid="timeline-tab" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Timeline</span>
              </TabsTrigger>
              <TabsTrigger value="tasks" data-testid="tasks-tab" className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Tasks</span>
              </TabsTrigger>
              <TabsTrigger value="design" data-testid="design-tab" className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">Design</span>
              </TabsTrigger>
              <TabsTrigger value="resources" data-testid="resources-tab" className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Resources</span>
              </TabsTrigger>
              <TabsTrigger value="settings" data-testid="settings-tab" className="hidden lg:flex items-center gap-2">
                <SettingsIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-12">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Routes>
            <Route path="/" element={<DetailsPage project={project} onUpdate={loadProject} />} />
            <Route path="/details" element={<DetailsPage project={project} onUpdate={loadProject} />} />
            <Route path="/overview" element={<OverviewPage projectId={project?.id} />} />
            <Route path="/timeline" element={<TimelinePage projectId={project?.id} />} />
            <Route path="/tasks" element={<TasksPage projectId={project?.id} />} />
            <Route path="/design" element={<DesignStudio projectId={project?.id} />} />
            <Route path="/resources" element={<ResourcesPage projectId={project?.id} />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </motion.div>
      </div>
    </div>
  );
};

export default ProjectLayout;