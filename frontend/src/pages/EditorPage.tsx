import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Button } from "../components/ui/Button";
import { ThemeToggle } from "../components/ThemeToggle";

interface ReqItem {
  id: string;
  description: string;
}

interface ReqDoc {
  introduction: string;
  functional_requirements: ReqItem[];
  non_functional_requirements: ReqItem[];
  constraints: ReqItem[];
  assumptions: ReqItem[];
}

interface Version {
  id: number;
  version_number: number;
  content: string;
  created_at: string;
}

import { BGPattern } from "../components/ui/bg-pattern";

export default function EditorPage() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const [version, setVersion] = useState<Version | null>(null);
  const [doc, setDoc] = useState<ReqDoc | null>(null);
  const [activeElementId, setActiveElementId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [draftStatus, setDraftStatus] = useState<string>("In Review");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetchLatestVersion();
    fetchDraftStatus();
  }, [draftId]);

  const fetchDraftStatus = async () => {
    try {
      const res = await api.get(`/workflow/drafts/${draftId}`);
      if (res.data) setDraftStatus(res.data.status);
    } catch (e) {
      console.error("Failed to fetch draft", e);
    }
  };

  const fetchLatestVersion = async () => {
    try {
      const res = await api.get(`/requirements/${draftId}/versions`);
      const versions: Version[] = res.data;
      if (versions.length > 0) {
        // Get the latest
        const latest = versions[versions.length - 1];
        setVersion(latest);
        setDoc(JSON.parse(latest.content));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleApprove = async () => {
    if (!version) return;
    try {
      await api.post("/reviews/approvals", { version_id: version.id, status: "Approved" });
      setDraftStatus("Approved");
    } catch (e) {
      alert("Failed to approve");
    }
  };

  const handleReject = async () => {
    if (!version) return;
    try {
      await api.post("/reviews/approvals", { version_id: version.id, status: "Rejected" });
      setDraftStatus("Rejected");
    } catch (e) {
      alert("Failed to reject");
    }
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    try {
      await api.post("/requirements/generate", { draft_id: Number(draftId) });
      await fetchLatestVersion();
      await fetchDraftStatus();
    } catch (e) {
      alert("Failed to regenerate requirements");
    } finally {
      setIsGenerating(false);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!version || !activeElementId || !commentText) return;
    try {
      const res = await api.post("/reviews/comments", {
        version_id: version.id,
        requirement_element_id: activeElementId,
        comment_text: commentText
      });
      setComments([...comments, res.data]);
      setCommentText("");
    } catch (e) {
      console.error(e);
    }
  };

  const renderSection = (title: string, items: ReqItem[]) => (
    <div className="mb-6">
      <h3 className="text-xl font-bold mb-3 border-b pb-2">{title}</h3>
      <div className="space-y-2">
        {items.map(item => (
          <div 
            key={item.id} 
            onClick={() => setActiveElementId(item.id)}
            className={`p-3 rounded border cursor-pointer transition-colors ${activeElementId === item.id ? 'border-foreground bg-muted shadow-sm' : 'hover:bg-slate-50'}`}
          >
            <span className="font-semibold text-foreground mr-2">[{item.id}]</span>
            {item.description}
          </div>
        ))}
      </div>
    </div>
  );

  if (!doc) return <div className="p-8">Loading draft...</div>;

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground font-sans transition-colors duration-300 relative z-0">
      <BGPattern variant="grid" mask="fade-edges" />
      {/* Editor Main Content */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        <div className="absolute top-4 left-4 flex gap-4 items-center">

          <Button 
            onClick={() => navigate('/dashboard')} 
            variant="ghost" 
          >
            &larr; Dashboard
          </Button>
          <ThemeToggle />
        </div>
        <div className="max-w-4xl mx-auto space-y-6 bg-card text-card-foreground p-10 rounded-xl shadow-sm border mt-8 transition-colors">
          <div className="flex justify-between items-center mb-8 border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight">System Requirements Document</h1>
                {draftStatus === "Approved" && (
                  <span className="bg-muted text-foreground text-xs font-bold px-2 py-1 rounded border border-border uppercase tracking-widest">
                    Approved & Locked
                  </span>
                )}
                {draftStatus === "Rejected" && (
                  <span className="bg-muted text-foreground text-xs font-bold px-2 py-1 rounded border border-border uppercase tracking-widest">
                    Rejected - Needs Revision
                  </span>
                )}
              </div>
              <p className="text-slate-500 mt-1 font-mono text-sm tracking-widest">VERSION {version?.version_number}.0</p>
            </div>
            <Button onClick={() => navigate(`/drafts/${draftId}/uml`)} variant="outline" className="border-foreground text-foreground hover:bg-muted">
              View UML Diagrams
            </Button>
          </div>

          <div className="mb-8 p-6 bg-muted/50 rounded-lg text-sm leading-relaxed border border-border italic">
            <span className="font-bold uppercase tracking-wider text-xs not-italic mr-2">Context:</span> 
            {doc.introduction}
          </div>

          {renderSection("Functional Requirements", doc.functional_requirements || [])}
          {renderSection("Non-Functional Requirements", doc.non_functional_requirements || [])}
          {renderSection("Constraints", doc.constraints || [])}
          {renderSection("Assumptions", doc.assumptions || [])}
        </div>
      </div>

      {/* Review & Comment Panel Sidebar */}
      <div className="w-[400px] border-l border-border bg-card flex flex-col shadow-2xl z-10 transition-transform">
        <div className="p-6 border-b border-border bg-muted/50 font-semibold text-lg flex justify-between items-center">
          Review Discussion
          <span className="text-xs bg-foreground text-background font-mono px-2 py-1 rounded-full">{version?.version_number}.0</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeElementId ? (
            <div className="animate-in slide-in-from-right-2 duration-300">
              <h4 className="font-bold text-sm text-slate-500 mb-4 flex items-center gap-2 uppercase tracking-wide">
                Targeting: <span className="bg-muted border border-border text-foreground px-2 py-0.5 rounded shadow-sm">{activeElementId}</span>
              </h4>
              <div className="space-y-4 mb-6">
                {comments.filter(c => c.requirement_element_id === activeElementId).map((c, i) => (
                  <div key={i} className="text-sm p-4 bg-muted border border-border rounded-tr-xl rounded-b-xl relative shadow-sm text-foreground leading-relaxed">
                    {c.comment_text}
                  </div>
                ))}
              </div>
              <form onSubmit={submitComment} className="flex flex-col gap-3">
                <textarea
                  className="w-full p-3 border border-border rounded text-sm min-h-[100px] focus:ring-2 focus:ring-foreground focus:outline-none transition-shadow disabled:bg-muted disabled:cursor-not-allowed bg-background text-foreground"
                  placeholder={draftStatus === "Approved" ? "This document is locked and cannot accept new comments." : "Leave actionable feedback tied to this requirement..."}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  disabled={draftStatus === "Approved" || draftStatus === "Rejected"}
                />
                <Button size="sm" variant="default" disabled={draftStatus === "Approved" || draftStatus === "Rejected"}>Post Comment</Button>
              </form>
            </div>
          ) : (
            <div className="text-sm text-slate-400 text-center p-8 border-2 border-dashed border-border rounded-xl leading-relaxed">
              Click any element in the document (e.g. <span className="font-bold text-foreground/70">[FR-1]</span>) to open the discussion thread and trace comments directly to it.
            </div>
          )}
        </div>

        <div className="p-6 border-t border-border bg-muted/50 space-y-4">
          <p className="text-xs font-bold text-center text-muted-foreground uppercase tracking-widest border-b border-border pb-2">Formal Gate Action</p>
          {draftStatus === "Approved" ? (
            <div className="text-center text-foreground font-bold text-sm bg-muted py-3 rounded border border-border">
              Requirements Officially Approved
            </div>
          ) : draftStatus === "Rejected" ? (
            <div className="flex flex-col gap-2">
              <Button onClick={handleRegenerate} disabled={isGenerating} variant="default" className="w-full shadow-sm font-bold">
                {isGenerating ? "Regenerating..." : "Regenerate Requirements (Include Feedback)"}
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button onClick={handleApprove} variant="default" className="flex-1 shadow-sm font-bold">Approve Release</Button>
              <Button onClick={handleReject} variant="outline" className="flex-1 font-bold">Reject</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
