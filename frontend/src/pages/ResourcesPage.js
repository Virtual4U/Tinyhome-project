import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Plus, Trash2, FileText, Link as LinkIcon, Users, DollarSign, Edit, Save, X, Pen } from 'lucide-react';
import HandwritingCanvas from '../components/HandwritingCanvas';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResourcesPage = ({ projectId }) => {
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState('');
  const [savedNotes, setSavedNotes] = useState('');
  const [links, setLinks] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [budget, setBudget] = useState({ allocated: '', spent: '', notes: '' });
  const [handwrittenNotes, setHandwrittenNotes] = useState([]);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [linkForm, setLinkForm] = useState({ title: '', url: '', description: '' });
  const [contactForm, setContactForm] = useState({ name: '', role: '', email: '', phone: '' });

  useEffect(() => {
    if (projectId) {
      loadResources();
    }
  }, [projectId]);

  const loadResources = async () => {
    const stored = localStorage.getItem(`project_resources_${projectId}`);
    if (stored) {
      const data = JSON.parse(stored);
      setSavedNotes(data.notes || '');
      setNotes(data.notes || '');
      setLinks(data.links || []);
      setContacts(data.contacts || []);
      setBudget(data.budget || { allocated: '', spent: '', notes: '' });
      setHandwrittenNotes(data.handwrittenNotes || []);
    }
  };

  const saveResources = (data) => {
    const current = JSON.parse(localStorage.getItem(`project_resources_${projectId}`) || '{}');
    const updated = { ...current, ...data };
    localStorage.setItem(`project_resources_${projectId}`, JSON.stringify(updated));
  };

  const handleSaveNotes = () => {
    saveResources({ notes });
    setSavedNotes(notes);
    setEditingNotes(false);
    toast.success('Notes saved!');
  };

  const handleAddLink = () => {
    const newLink = { ...linkForm, id: Date.now() };
    const updatedLinks = [...links, newLink];
    setLinks(updatedLinks);
    saveResources({ links: updatedLinks });
    setLinkForm({ title: '', url: '', description: '' });
    setShowLinkDialog(false);
    toast.success('Link added!');
  };

  const handleDeleteLink = (id) => {
    const updatedLinks = links.filter(l => l.id !== id);
    setLinks(updatedLinks);
    saveResources({ links: updatedLinks });
    toast.success('Link removed');
  };

  const handleAddContact = () => {
    const newContact = { ...contactForm, id: Date.now() };
    const updatedContacts = [...contacts, newContact];
    setContacts(updatedContacts);
    saveResources({ contacts: updatedContacts });
    setContactForm({ name: '', role: '', email: '', phone: '' });
    setShowContactDialog(false);
    toast.success('Contact added!');
  };

  const handleDeleteContact = (id) => {
    const updatedContacts = contacts.filter(c => c.id !== id);
    setContacts(updatedContacts);
    saveResources({ contacts: updatedContacts });
    toast.success('Contact removed');
  };

  const handleSaveBudget = () => {
    saveResources({ budget });
    toast.success('Budget saved!');
  };

  const handleSaveHandwriting = (dataURL) => {
    const newNote = {
      id: Date.now(),
      data: dataURL,
      createdAt: new Date().toISOString()
    };
    const updatedNotes = [...handwrittenNotes, newNote];
    setHandwrittenNotes(updatedNotes);
    saveResources({ handwrittenNotes: updatedNotes });
  };

  const handleDeleteHandwriting = (id) => {
    const updatedNotes = handwrittenNotes.filter(n => n.id !== id);
    setHandwrittenNotes(updatedNotes);
    saveResources({ handwrittenNotes: updatedNotes });
    toast.success('Handwritten note deleted');
  };

  const budgetRemaining = budget.allocated && budget.spent 
    ? parseFloat(budget.allocated) - parseFloat(budget.spent)
    : 0;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Build Resources</h2>
        <p className="text-sm text-muted-foreground">Materials, suppliers, contractors, and construction notes</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-6">
          <TabsTrigger value="notes" data-testid="notes-tab" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>Notes</span>
          </TabsTrigger>
          <TabsTrigger value="handwriting" data-testid="handwriting-tab" className="flex items-center gap-2">
            <Pen className="w-4 h-4" />
            <span>Handwriting</span>
          </TabsTrigger>
          <TabsTrigger value="links" data-testid="links-tab" className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4" />
            <span>Links</span>
          </TabsTrigger>
          <TabsTrigger value="contacts" data-testid="contacts-tab" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>Contacts</span>
          </TabsTrigger>
          <TabsTrigger value="budget" data-testid="budget-tab" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            <span>Budget</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notes">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border/50 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Build Notes</h3>
              {!editingNotes ? (
                <Button data-testid="edit-notes-btn" onClick={() => setEditingNotes(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => {
                    setNotes(savedNotes);
                    setEditingNotes(false);
                  }}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button data-testid="save-notes-btn" onClick={handleSaveNotes}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              )}
            </div>
            {editingNotes ? (
              <Textarea
                data-testid="notes-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add construction notes, material specs, measurements, ideas..."
                rows={12}
                className="w-full"
              />
            ) : (
              <div className="min-h-[200px] p-4 bg-background/50 rounded-lg">
                <p className="whitespace-pre-wrap" data-testid="notes-display">
                  {savedNotes || 'No notes yet. Click Edit to add notes.'}
                </p>
              </div>
            )}
          </motion.div>
        </TabsContent>

        <TabsContent value="handwriting">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-card border border-border/50 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Create Handwritten Note</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Use your Apple Pencil, stylus, or finger to write, draw, or sketch notes
              </p>
              <HandwritingCanvas 
                onSave={handleSaveHandwriting}
                canvasId="new"
              />
            </div>

            {handwrittenNotes.length > 0 && (
              <div>
                <h3 className="text-lg font-bold mb-4">Saved Handwritten Notes</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="handwritten-notes-list">
                  {handwrittenNotes.map((note, index) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-card border border-border/50 rounded-xl p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(note.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`delete-handwritten-${note.id}`}
                          onClick={() => handleDeleteHandwriting(note.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                      <img
                        src={note.data}
                        alt="Handwritten note"
                        className="w-full rounded-lg border border-border/50"
                        data-testid={`handwritten-image-${note.id}`}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </TabsContent>

        <TabsContent value="links">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex justify-end">
              <Button data-testid="add-link-btn" onClick={() => setShowLinkDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Link
              </Button>
            </div>

            {links.length === 0 ? (
              <div className="bg-card border border-border/50 rounded-xl p-12 text-center">
                <LinkIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No resources yet</h3>
                <p className="text-muted-foreground mb-6">Add supplier links, building codes, material catalogs</p>
                <Button onClick={() => setShowLinkDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Link
                </Button>
              </div>
            ) : (
              <div className="grid gap-4" data-testid="links-list">
                {links.map((link, index) => (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card border border-border/50 rounded-xl p-6 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold mb-1">{link.title}</h4>
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline mb-2 block"
                        >
                          {link.url}
                        </a>
                        {link.description && (
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`delete-link-${link.id}`}
                        onClick={() => handleDeleteLink(link.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </TabsContent>

        <TabsContent value="contacts">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex justify-end">
              <Button data-testid="add-contact-btn" onClick={() => setShowContactDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </div>

            {contacts.length === 0 ? (
              <div className="bg-card border border-border/50 rounded-xl p-12 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No contacts yet</h3>
                <p className="text-muted-foreground mb-6">Add contractors, suppliers, inspectors, and consultants</p>
                <Button onClick={() => setShowContactDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Contact
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="contacts-list">
                {contacts.map((contact, index) => (
                  <motion.div
                    key={contact.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card border border-border/50 rounded-xl p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-bold">{contact.name}</h4>
                        <p className="text-sm text-muted-foreground">{contact.role}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`delete-contact-${contact.id}`}
                        onClick={() => handleDeleteContact(contact.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                    {contact.email && (
                      <p className="text-sm mb-1">
                        <span className="text-muted-foreground">Email:</span> {contact.email}
                      </p>
                    )}
                    {contact.phone && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Phone:</span> {contact.phone}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </TabsContent>

        <TabsContent value="budget">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border/50 rounded-xl p-8"
          >
            <h3 className="text-lg font-bold mb-6">Construction Budget</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="budget-allocated">Total Budget</Label>
                  <Input
                    id="budget-allocated"
                    data-testid="budget-allocated-input"
                    type="number"
                    value={budget.allocated}
                    onChange={(e) => setBudget({ ...budget, allocated: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="budget-spent">Amount Spent</Label>
                  <Input
                    id="budget-spent"
                    data-testid="budget-spent-input"
                    type="number"
                    value={budget.spent}
                    onChange={(e) => setBudget({ ...budget, spent: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Remaining</Label>
                  <div className="h-10 flex items-center px-3 bg-background/50 rounded-md border border-border/50">
                    <span className="text-lg font-bold" data-testid="budget-remaining">
                      ${budgetRemaining.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget-notes">Budget Notes</Label>
                <Textarea
                  id="budget-notes"
                  data-testid="budget-notes-textarea"
                  value={budget.notes}
                  onChange={(e) => setBudget({ ...budget, notes: e.target.value })}
                  placeholder="Track materials, labor costs, permit fees, unexpected expenses..."
                  rows={4}
                />
              </div>

              <Button data-testid="save-budget-btn" onClick={handleSaveBudget} className="w-full">
                <Save className="w-4 h-4 mr-2" />
                Save Budget
              </Button>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>

      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent data-testid="link-dialog">
          <DialogHeader>
            <DialogTitle>Add Resource Link</DialogTitle>
            <DialogDescription>Add a supplier, building code, or material catalog</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                data-testid="link-title-input"
                value={linkForm.title}
                onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
                placeholder="e.g., Lumber Supplier, Building Codes, Material Catalog"
              />
            </div>
            <div className="space-y-2">
              <Label>URL *</Label>
              <Input
                data-testid="link-url-input"
                value={linkForm.url}
                onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                data-testid="link-description-input"
                value={linkForm.description}
                onChange={(e) => setLinkForm({ ...linkForm, description: e.target.value })}
                placeholder="Optional description"
                rows={2}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowLinkDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleAddLink} 
                className="flex-1"
                data-testid="save-link-btn"
                disabled={!linkForm.title || !linkForm.url}
              >
                Add Link
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
        <DialogContent data-testid="contact-dialog">
          <DialogHeader>
            <DialogTitle>Add Contact</DialogTitle>
            <DialogDescription>Add a contractor, supplier, inspector, or consultant</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                data-testid="contact-name-input"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label>Role *</Label>
              <Input
                data-testid="contact-role-input"
                value={contactForm.role}
                onChange={(e) => setContactForm({ ...contactForm, role: e.target.value })}
                placeholder="General Contractor, Electrician, Plumber, Supplier..."
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                data-testid="contact-email-input"
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="john@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                data-testid="contact-phone-input"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowContactDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleAddContact} 
                className="flex-1"
                data-testid="save-contact-btn"
                disabled={!contactForm.name || !contactForm.role}
              >
                Add Contact
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResourcesPage;
