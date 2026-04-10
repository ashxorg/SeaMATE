/// <reference types="vite/client" />
import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { ThemeToggle } from "../components/ThemeToggle";
import { api } from "../lib/api";

interface Question {
  id: number;
  question_text: string;
}

import { BGPattern } from "../components/ui/bg-pattern";

export default function ProjectWizard() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState<"IDEA" | "QUESTIONS" | "GENERATING">("IDEA");
  const [idea, setIdea] = useState("");
  const [draftId, setDraftId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const apiKey = import.meta.env.VITE_OCR_API_KEY;
      if (!apiKey) {
        alert("OCR API Key is missing. Please check your .env file.");
        setIsExtracting(false);
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("scale", "true");
      formData.append("isOverlayRequired", "false");

      const response = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        headers: {
          "apikey": apiKey
        },
        body: formData
      });

      const data = await response.json();
      if (data.IsErroredOnProcessing || !data.ParsedResults) {
        alert("OCR Error: " + (data.ErrorMessage || "Could not parse document."));
      } else {
        const text = data.ParsedResults[0]?.ParsedText || "";
        setIdea(prev => prev ? prev + "\n\n" + text : text);
      }
    } catch (err) {
      alert("Failed to upload/process the document.");
    } finally {
      setIsExtracting(false);
      // reset file input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const submitIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    
    const draftRes = await api.post("/workflow/drafts", { project_id: Number(projectId), idea });
    const newDraftId = draftRes.data.id;
    setDraftId(newDraftId);
    
    const qRes = await api.post(`/workflow/drafts/${newDraftId}/clarify`);
    if (qRes.data && qRes.data.length > 0) {
      setQuestions(qRes.data);
      setStep("QUESTIONS");
    } else {
      generateRequirements(newDraftId);
    }
  };

  const submitAnswer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = questions[currentQIndex];
    if (currentAnswer.trim()) {
      await api.post(`/workflow/questions/${q.id}/answer`, { question_id: q.id, answer_text: currentAnswer });
    }
    
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
      setCurrentAnswer("");
    } else {
      generateRequirements(draftId!);
    }
  };

  const generateRequirements = async (dId: number) => {
    setStep("GENERATING");
    try {
      await api.post("/requirements/generate", { draft_id: dId });
      navigate(`/drafts/${dId}/editor`);
    } catch (err) {
      alert("Failed to generate requirements");
    }
  };

  return (
    <div className="relative min-h-screen w-full z-0 overflow-hidden bg-background">
      <BGPattern variant="grid" mask="fade-edges" />
      <div className="p-8 max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500 relative z-10">
        <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground drop-shadow-sm">SEA-Mate Wizard</h1>
        <ThemeToggle />
      </div>
      
      {step === "IDEA" && (
        <Card>
          <CardHeader>
            <CardTitle>Describe Your System Idea</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitIdea} className="space-y-4">
              <div className="flex justify-between items-center bg-muted/30 p-2 rounded-t-md border border-b-0 border-input">
                <span className="text-sm text-muted-foreground font-medium px-2">System Idea Content</span>
                <div>
                  <input 
                    type="file" 
                    accept=".pdf,.png,.jpg,.jpeg" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload}
                  />
                  <Button 
                    type="button" 
                    variant="secondary" 
                    size="sm" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting}
                  >
                    {isExtracting ? "Extracting Text..." : "Upload Document"}
                  </Button>
                </div>
              </div>
              <textarea
                className="w-full min-h-[200px] p-4 rounded-b-md border border-input bg-background text-foreground focus:ring-2 focus:ring-ring outline-none resize-none leading-relaxed"
                placeholder="E.g., I want to build a banking app where users can transfer money..."
                value={idea}
                onChange={e => setIdea(e.target.value)}
              />
              <Button type="submit" variant="default" className="w-full" disabled={!idea.trim()}>Generate Draft & Context Questions</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {step === "QUESTIONS" && (
        <Card>
          <CardHeader>
            <CardTitle>Clarifying Questions 
              <span className="text-sm font-normal text-muted-foreground ml-4">
                ({currentQIndex + 1} of {questions.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-lg font-medium p-4 bg-muted/50 rounded-md border shadow-inner text-foreground border-border">
                {questions[currentQIndex]?.question_text}
              </div>
              <form onSubmit={submitAnswer} className="space-y-4">
                <Input
                  autoFocus
                  placeholder="Your answer (optional)..."
                  value={currentAnswer}
                  onChange={e => setCurrentAnswer(e.target.value)}
                />
                <div className="flex gap-4">
                  <Button type="submit" variant="default" className="flex-1 shrink-0 transition-all">Submit Answer</Button>
                  <Button type="button" variant="outline" onClick={() => submitAnswer()} className="flex-1">Skip Question</Button>
                </div>
              </form>
            </div>
          </CardContent>
        </Card>
      )}
      
      {step === "GENERATING" && (
        <Card className="border-foreground/20 border-2 shadow-lg">
          <CardContent className="flex flex-col items-center justify-center p-12 space-y-4">
            <div className="text-xl font-bold text-foreground animate-pulse">Generating Structured Requirements...</div>
            <p className="text-muted-foreground text-center">Transforming unstructured ideas and context into compliant FR and NFR architectures.</p>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  );
}
