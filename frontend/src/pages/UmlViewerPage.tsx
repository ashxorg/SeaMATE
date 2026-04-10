import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Button } from "../components/ui/Button";
import { ThemeToggle } from "../components/ThemeToggle";

interface UML {
  id: number;
  type: string;
  plantuml_code: string;
  image_url: string;
}

import { BGPattern } from "../components/ui/bg-pattern";

export default function UmlViewerPage() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const [versionId, setVersionId] = useState<number | null>(null);
  const [diagrams, setDiagrams] = useState<UML[]>([]);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("UseCase");

  useEffect(() => {
    fetchLatestVersion();
  }, [draftId]);

  const fetchLatestVersion = async () => {
    try {
      const res = await api.get(`/requirements/${draftId}/versions`);
      const versions = res.data;
      if (versions.length > 0) {
        const latest = versions[versions.length - 1];
        setVersionId(latest.id);
        fetchDiagrams(latest.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDiagrams = async (vId: number) => {
    try {
      const res = await api.get(`/uml/version/${vId}`);
      if (res.data) setDiagrams(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const generateDiagram = async (type: string) => {
    if (!versionId) return;
    setGenerating(true);
    try {
      const res = await api.post("/uml/generate", { version_id: versionId, diagram_type: type });
      setDiagrams(prev => [...prev.filter(d => d.type !== type), res.data]);
      setActiveTab(type);
    } catch (e) {
      alert("Failed to generate UML");
    } finally {
      setGenerating(false);
    }
  };

  const activeDiagram = diagrams.find(d => d.type === activeTab);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden flex flex-col font-sans transition-colors duration-300 relative z-0">
      <BGPattern variant="grid" mask="fade-edges" />
      <div className="bg-card border-b border-border px-8 py-4 flex items-center justify-between shadow-sm z-10">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">UML Traceability View</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Validating Requirements <span className="mx-2">&rarr;</span> Visual Architecture
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Button variant="outline" className="border-border" onClick={() => navigate(`/drafts/${draftId}/editor`)}>Back to Document</Button>
          <Button onClick={() => navigate("/dashboard")}>Dashboard</Button>
        </div>
      </div>

      <div className="flex-1 flex p-8 gap-8 max-w-[1600px] auto w-full">
        {/* Controls */}
        <div className="w-72 flex col space-y-4">
           <div className="flex flex-col w-full h-full bg-card rounded-xl border border-border p-4 shadow-sm">
              <div className="text-xs uppercase tracking-widest font-bold text-muted-foreground mb-6 pb-2 border-b border-border">Architecture Views</div>
              {["UseCase", "Class", "Sequence"].map(t => (
                <div key={t} className="flex flex-col gap-3 mb-6">
                  <Button 
                    variant={activeTab === t ? "default" : "outline"}
                    className={`w-full justify-start text-left font-semibold ${activeTab === t ? 'shadow-md' : 'text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                    onClick={() => setActiveTab(t)}
                  >
                    {t} Diagram
                  </Button>
                  {!diagrams.some(d => d.type === t) && (
                    <Button size="sm" variant="secondary" disabled={generating} onClick={() => generateDiagram(t)} className="justify-start px-4 w-full text-foreground/70">
                      {generating && activeTab === t ? "Generating via AI..." : `+ Auto Generate`}
                    </Button>
                  )}
                </div>
              ))}
           </div>
        </div>

        {/* Viewer */}
        <div className="flex-1 bg-card border border-border rounded-xl shadow-md p-8 flex items-center justify-center relative flex-col overflow-hidden">
          {activeDiagram ? (
            <>
               <div className="flex-1 w-full bg-slate-50/50 rounded-lg border-2 border-dashed flex items-center justify-center p-8 overflow-auto">
                 <img src={activeDiagram.image_url} alt={`${activeTab} diagram`} className="max-w-full m-auto drop-shadow-xl saturate-150 transition-all" />
               </div>
               <div className="mt-6 w-full max-h-48 overflow-auto">
                 <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Generated PlantUML Syntax</div>
                 <div className="text-xs text-slate-600 font-mono whitespace-pre text-left bg-slate-100 p-4 rounded-lg border shadow-inner">
                   {activeDiagram.plantuml_code}
                 </div>
               </div>
            </>
          ) : (
            <div className="text-slate-500 text-center max-w-sm flex flex-col items-center">
              <div className="rounded-full bg-slate-100 p-6 mb-6">
                 {/* Decorative Icon Circle */}
                 <div className="w-12 h-12 border-4 border-slate-300 rounded-lg flex items-center justify-center opacity-50 relative">
                    <div className="w-3 h-3 bg-slate-300 absolute -top-1.5 -left-1.5 rounded-full" />
                    <div className="w-3 h-3 bg-slate-300 absolute -bottom-1.5 -right-1.5 rounded-full" />
                 </div>
              </div>
              <p className="mb-6 font-medium leading-relaxed">No abstract representation has been formalized for the <strong>{activeTab}</strong> architecture in this version yet.</p>
              <Button size="lg" className="w-full shadow-lg font-bold" onClick={() => generateDiagram(activeTab)} disabled={generating}>
                {generating ? "Synthesizing AI Insights..." : "Generate Traceable UML"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
