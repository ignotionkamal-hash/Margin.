import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useProjects, useDeleteProject, useUpdateOutcome, useUpdateTags } from "@/hooks/use-projects";
import { LayoutShell } from "@/components/layout-shell";
import { Button } from "@/components/ui/button-custom";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/pricing";
import { Plus, MoreHorizontal, Trash2, Loader2, FileText, CheckCircle2, XCircle, Clock, Mail, Tag, X } from "lucide-react";
import type { Project } from "@shared/schema";

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const updateOutcome = useUpdateOutcome();
  const updateTags = useUpdateTags();
  
  const [outcomeProject, setOutcomeProject] = useState<Project | null>(null);
  const [tagsProject, setTagsProject] = useState<Project | null>(null);
  const [emailProject, setEmailProject] = useState<Project | null>(null);
  const [newTag, setNewTag] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [selectedOutcome, setSelectedOutcome] = useState<string>("pending");
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const allTags = projects ? Array.from(new Set(projects.flatMap(p => p.tags || []))) : [];
  
  const filteredProjects = tagFilter 
    ? projects?.filter(p => (p.tags || []).includes(tagFilter))
    : projects;

  const handleOutcomeSubmit = () => {
    if (!outcomeProject) return;
    updateOutcome.mutate({
      id: outcomeProject.id,
      outcome: selectedOutcome,
      finalPrice: selectedOutcome === 'won' && finalPrice ? parseInt(finalPrice) : undefined
    }, {
      onSuccess: () => {
        setOutcomeProject(null);
        setFinalPrice("");
        setSelectedOutcome("pending");
      }
    });
  };

  const handleAddTag = () => {
    if (!tagsProject || !newTag.trim()) return;
    const currentTags = tagsProject.tags || [];
    if (!currentTags.includes(newTag.trim())) {
      updateTags.mutate({
        id: tagsProject.id,
        tags: [...currentTags, newTag.trim()]
      }, {
        onSuccess: () => {
          setNewTag("");
        }
      });
    }
  };

  const handleRemoveTag = (tag: string) => {
    if (!tagsProject) return;
    const currentTags = tagsProject.tags || [];
    updateTags.mutate({
      id: tagsProject.id,
      tags: currentTags.filter((t: string) => t !== tag)
    });
  };

  if (isLoading) {
    return (
      <LayoutShell>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between mb-8 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-serif font-medium text-white">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your pricing models and history.</p>
          </div>
          <Link href="/new">
            <Button variant="premium" className="hidden sm:flex">
              <Plus className="mr-2 h-4 w-4" /> New Project
            </Button>
          </Link>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setTagFilter(null)}
              className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                !tagFilter ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              data-testid="filter-all"
            >
              All
            </button>
            {allTags.map((tag: string) => (
              <button
                key={tag}
                onClick={() => setTagFilter(tag)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  tagFilter === tag ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                data-testid={`filter-${tag}`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {!filteredProjects || filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center border border-dashed border-white/10 rounded-2xl bg-card/20">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-medium text-white mb-2">No projects yet</h3>
            <p className="text-muted-foreground max-w-md mb-8">
              Start by creating a new project estimation to calculate a fair price for your work.
            </p>
            <Link href="/new">
              <Button size="lg" variant="premium">Create Your First Estimate</Button>
            </Link>
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                variants={item}
                className="group relative bg-card hover:bg-card/80 border border-white/5 hover:border-white/10 rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                data-testid={`project-card-${project.id}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                        {project.clientType} • {project.projectType}
                      </p>
                      <OutcomeBadge outcome={project.outcome || 'pending'} />
                    </div>
                    <h3 className="text-xl font-medium text-white truncate pr-4" title={project.name}>
                      {project.name}
                    </h3>
                    {(project.tags || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(project.tags as string[]).slice(0, 3).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {(project.tags as string[]).length > 3 && (
                          <Badge variant="outline" className="text-xs">+{(project.tags as string[]).length - 3}</Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white -mr-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-border">
                      <DropdownMenuItem 
                        onClick={() => {
                          setOutcomeProject(project);
                          setSelectedOutcome(project.outcome || 'pending');
                          setFinalPrice(project.finalPrice?.toString() || '');
                        }}
                        className="cursor-pointer"
                        data-testid={`outcome-btn-${project.id}`}
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" /> Update Outcome
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setTagsProject(project)}
                        className="cursor-pointer"
                        data-testid={`tags-btn-${project.id}`}
                      >
                        <Tag className="mr-2 h-4 w-4" /> Manage Tags
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setEmailProject(project)}
                        className="cursor-pointer"
                        data-testid={`email-btn-${project.id}`}
                      >
                        <Mail className="mr-2 h-4 w-4" /> Email Templates
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => deleteProject.mutate(project.id)}
                        className="text-destructive focus:text-destructive cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-background/40 p-3 rounded-lg border border-white/5">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Walk-Away</p>
                      <p className="text-lg font-serif">{formatCurrency(project.confidenceLow ?? 0)}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                      <p className="text-[10px] text-primary/80 uppercase tracking-wider mb-1">Target</p>
                      <p className="text-xl font-serif text-white">{formatCurrency(project.recommendedPrice)}</p>
                    </div>
                    <div className="bg-background/40 p-3 rounded-lg border border-white/5">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Stretch</p>
                      <p className="text-lg font-serif">{formatCurrency(project.confidenceHigh ?? 0)}</p>
                    </div>
                  </div>
                  {project.outcome === 'won' && project.finalPrice && (
                    <div className="text-center py-2 bg-green-500/10 rounded-lg border border-green-500/20">
                      <p className="text-xs text-green-400">Won at {formatCurrency(project.finalPrice)}</p>
                    </div>
                  )}
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Created</p>
                    <p className="text-xs font-mono text-white/40">
                      {project.createdAt && format(new Date(project.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
            
            <motion.div variants={item} className="h-full">
              <Link href="/new">
                <div className="h-full min-h-[200px] border border-dashed border-white/10 hover:border-white/30 hover:bg-white/5 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group">
                  <div className="w-12 h-12 rounded-full bg-white/5 group-hover:bg-white/10 flex items-center justify-center mb-4 transition-colors">
                    <Plus className="w-6 h-6 text-muted-foreground group-hover:text-white" />
                  </div>
                  <p className="font-medium text-muted-foreground group-hover:text-white transition-colors">New Estimate</p>
                </div>
              </Link>
            </motion.div>
          </motion.div>
        )}
      </div>

      <OutcomeDialog
        project={outcomeProject}
        open={!!outcomeProject}
        onClose={() => setOutcomeProject(null)}
        selectedOutcome={selectedOutcome}
        setSelectedOutcome={setSelectedOutcome}
        finalPrice={finalPrice}
        setFinalPrice={setFinalPrice}
        onSubmit={handleOutcomeSubmit}
        isPending={updateOutcome.isPending}
      />

      <TagsDialog
        project={tagsProject}
        open={!!tagsProject}
        onClose={() => setTagsProject(null)}
        newTag={newTag}
        setNewTag={setNewTag}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        isPending={updateTags.isPending}
      />

      <EmailTemplateDialog
        project={emailProject}
        open={!!emailProject}
        onClose={() => setEmailProject(null)}
      />
    </LayoutShell>
  );
}

function OutcomeBadge({ outcome }: { outcome: string }) {
  if (outcome === 'won') {
    return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle2 className="w-3 h-3 mr-1" />Won</Badge>;
  }
  if (outcome === 'lost') {
    return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Lost</Badge>;
  }
  return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
}

function OutcomeDialog({ 
  project, 
  open, 
  onClose, 
  selectedOutcome, 
  setSelectedOutcome, 
  finalPrice, 
  setFinalPrice, 
  onSubmit, 
  isPending 
}: {
  project: Project | null;
  open: boolean;
  onClose: () => void;
  selectedOutcome: string;
  setSelectedOutcome: (v: string) => void;
  finalPrice: string;
  setFinalPrice: (v: string) => void;
  onSubmit: () => void;
  isPending: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Did You Win This Project?</DialogTitle>
          <DialogDescription>
            Track your win rate to optimize your pricing strategy.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: 'won', label: 'Won', icon: CheckCircle2, color: 'green' },
              { value: 'lost', label: 'Lost', icon: XCircle, color: 'red' },
              { value: 'pending', label: 'Pending', icon: Clock, color: 'yellow' }
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setSelectedOutcome(opt.value)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedOutcome === opt.value 
                    ? `border-${opt.color}-500 bg-${opt.color}-500/10` 
                    : 'border-white/10 hover:border-white/20'
                }`}
                data-testid={`outcome-${opt.value}`}
              >
                <opt.icon className={`w-6 h-6 mx-auto mb-2 ${
                  selectedOutcome === opt.value ? `text-${opt.color}-400` : 'text-muted-foreground'
                }`} />
                <p className="text-sm font-medium">{opt.label}</p>
              </button>
            ))}
          </div>

          {selectedOutcome === 'won' && (
            <div>
              <label className="text-sm text-muted-foreground block mb-2">Final Price (optional)</label>
              <Input
                type="number"
                placeholder={project ? formatCurrency(project.recommendedPrice) : ''}
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
                className="bg-background"
                data-testid="input-final-price"
              />
              <p className="text-xs text-muted-foreground mt-1">
                What price did you actually close at?
              </p>
            </div>
          )}

          <Button 
            onClick={onSubmit} 
            disabled={isPending} 
            className="w-full"
            data-testid="btn-save-outcome"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Outcome
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TagsDialog({ 
  project, 
  open, 
  onClose, 
  newTag, 
  setNewTag, 
  onAddTag, 
  onRemoveTag,
  isPending 
}: {
  project: Project | null;
  open: boolean;
  onClose: () => void;
  newTag: string;
  setNewTag: (v: string) => void;
  onAddTag: () => void;
  onRemoveTag: (tag: string) => void;
  isPending: boolean;
}) {
  const tags = (project?.tags || []) as string[];
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Manage Tags</DialogTitle>
          <DialogDescription>
            Add tags like client type, industry, or category to track pricing patterns.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 pt-4">
          <div className="flex gap-2">
            <Input
              placeholder="e.g., e-commerce, startup, agency..."
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAddTag()}
              className="bg-background"
              data-testid="input-new-tag"
            />
            <Button onClick={onAddTag} disabled={isPending || !newTag.trim()} data-testid="btn-add-tag">
              Add
            </Button>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag: string) => (
                <Badge 
                  key={tag} 
                  variant="secondary" 
                  className="pl-3 pr-1 py-1.5 gap-1"
                >
                  {tag}
                  <button 
                    onClick={() => onRemoveTag(tag)} 
                    className="ml-1 hover:bg-white/10 rounded p-0.5"
                    data-testid={`remove-tag-${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {tags.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No tags yet. Add some to categorize this project.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EmailTemplateDialog({ project, open, onClose }: { project: Project | null; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  if (!project) return null;

  const templates = generateEmailTemplates(project);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Email Templates</DialogTitle>
          <DialogDescription>
            Copy and customize these templates to send your quote.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 pt-4">
          {templates.map((template, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-white">{template.title}</h3>
                <Badge variant="outline" className="text-xs">{template.price}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{template.description}</p>
              <div className="relative">
                <pre className="bg-background/50 p-4 rounded-lg text-sm whitespace-pre-wrap border border-white/5 text-muted-foreground">
                  {template.body}
                </pre>
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(template.body, template.title)}
                  data-testid={`copy-${template.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {copied === template.title ? 'Copied!' : 'Copy'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function generateEmailTemplates(project: Project) {
  const targetPrice = formatCurrency(project.recommendedPrice);
  const stretchPrice = formatCurrency(project.confidenceHigh || project.recommendedPrice * 1.2);
  const walkAwayPrice = formatCurrency(project.confidenceLow || project.recommendedPrice * 0.85);
  const urgencyText = project.urgency === 'high' ? 'accelerated timeline' : 'scope and quality level you are looking for';

  return [
    {
      title: 'Target Price Quote',
      price: targetPrice,
      description: 'Your recommended price - a fair rate that reflects the work involved.',
      body: `Hi [Client Name],

Thank you for considering me for ${project.name}. I have reviewed the project scope and I am excited about the opportunity to help.

Based on the requirements we discussed, my quote for this project is ${targetPrice}.

This includes [list main deliverables]. I estimate this will take approximately ${project.estimatedHours} hours of focused work.

I am confident this investment will deliver strong value for your [business/project]. Happy to discuss any questions you have.

Looking forward to working together!

Best,
[Your Name]`
    },
    {
      title: 'Premium/Stretch Quote',
      price: stretchPrice,
      description: 'Higher price for rush work, premium clients, or when you want to test the market.',
      body: `Hi [Client Name],

Thank you for reaching out about ${project.name}. This sounds like a great project and I would love to be involved.

Given the ${urgencyText}, my investment for this project is ${stretchPrice}.

At this level, you are getting:
- [Premium deliverable 1]
- [Premium deliverable 2]
- Priority communication and faster turnarounds
- [Any additional value]

I take on a limited number of projects to ensure quality, and I am reserving time in my schedule for this.

Let me know if you would like to proceed or if you have any questions.

Best regards,
[Your Name]`
    },
    {
      title: 'Negotiation Response',
      price: walkAwayPrice,
      description: 'When a client pushes back on price - this is your minimum acceptable rate.',
      body: `Hi [Client Name],

I appreciate you sharing your budget constraints for ${project.name}. I want to find a way to make this work.

I can adjust the scope to fit a ${walkAwayPrice} investment. Here is what that would include:

- [Reduced scope item 1]
- [Reduced scope item 2]
- [What is removed or simplified]

This is my best rate for this type of work. If the full scope is important to you, I am happy to revisit the original quote or discuss a phased approach.

Let me know what works best for your situation.

Best,
[Your Name]`
    }
  ];
}
