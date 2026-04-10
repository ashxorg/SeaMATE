import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { ThemeToggle } from "../components/ThemeToggle";
import { api } from "../lib/api";

interface Project {
  id: number;
  name: string;
  description: string;
}

import { BGPattern } from "../components/ui/bg-pattern";

export default function Dashboard() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchProjects();
  }, [isAuthenticated, navigate]);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects/");
      setProjects(res.data);
    } catch(e) { /* silent fail for MVP */ }
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName) return;
    try {
      const res = await api.post("/projects/", { name: newProjectName, description: "" });
      setProjects([...projects, res.data]);
      setNewProjectName("");
    } catch(e) { /* silent error */ }
  };

  const handleProjectClick = async (projectId: number) => {
    try {
      const res = await api.get(`/projects/${projectId}/drafts`);
      if (res.data && res.data.length > 0) {
        navigate(`/drafts/${res.data[0].id}/editor`);
      } else {
        navigate(`/projects/${projectId}/wizard`);
      }
    } catch (err) {
      navigate(`/projects/${projectId}/wizard`);
    }
  };

  const handleDelete = async (e: React.MouseEvent, projectId: number) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this entire project? This action cannot be undone.")) {
      try {
        await api.delete(`/projects/${projectId}`);
        setProjects(projects.filter(p => p.id !== projectId));
      } catch (err) {
        alert("Failed to delete project");
      }
    }
  };

  return (
    <div className="relative min-h-screen w-full z-0 overflow-hidden bg-background">
      <BGPattern variant="grid" mask="fade-edges" />
      <div className="p-8 max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500 relative z-10">
        <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground drop-shadow-sm">
          SEA-Mate <span className="text-foreground/80 font-semibold text-2xl">/ Projects</span>
        </h1>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Button variant="outline" onClick={logout} className="rounded-full px-6">Sign out</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="col-span-1 border-border bg-muted/30 shadow-inner">
          <CardHeader>
            <CardTitle className="text-xl text-foreground">New Workspace</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createProject} className="flex flex-col gap-3">
              <Input 
                placeholder="Project Name..." 
                value={newProjectName} 
                onChange={e => setNewProjectName(e.target.value)} 
              />
              <Button type="submit" variant="default">Create Project</Button>
            </form>
          </CardContent>
        </Card>

        <div className="col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Your Active Projects</h2>
          {projects.length === 0 ? (
            <div className="text-muted-foreground p-8 text-center rounded-lg border border-dashed">
              No projects yet. Create your first software workspace to get started!
            </div>
          ) : (
             <div className="grid sm:grid-cols-2 gap-4">
               {projects.map((p) => (
                 <Card key={p.id} className="hover:border-foreground/30 transition-colors cursor-pointer hover:shadow-md" onClick={() => handleProjectClick(p.id)}>
                   <CardHeader className="flex flex-row justify-between items-start space-y-0 pb-2">
                     <CardTitle className="text-lg text-foreground">{p.name}</CardTitle>
                     <Button 
                       type="button" 
                       variant="outline" 
                       size="sm" 
                       className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 h-8 px-2"
                       onClick={(e) => handleDelete(e as any, p.id)}
                     >
                       Delete
                     </Button>
                   </CardHeader>
                   <CardContent className="text-sm text-foreground/80 font-medium flex justify-between items-center pt-2">
                     <span>Open Workspace / Resume</span>
                     <span>&rarr;</span>
                   </CardContent>
                 </Card>
               ))}
             </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
