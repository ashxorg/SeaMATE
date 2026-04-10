import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { api } from "../lib/api";

import { BGPattern } from "../components/ui/bg-pattern";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);
      const res = await api.post("/auth/login", formData);
      login(res.data.access_token);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background relative overflow-hidden selection:bg-primary/30 z-0">
      <BGPattern variant="grid" mask="fade-edges" />
      
      <Card className="w-[420px] relative z-10 shadow-2xl border-white/10 bg-card/60 backdrop-blur-xl animate-in zoom-in-95 duration-500">
        <CardHeader className="text-center space-y-2 pb-6">
          <CardTitle className="text-3xl font-extrabold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Welcome Back</CardTitle>
          <p className="text-sm text-muted-foreground">Sign in to SEA-Mate to continue</p>
        </CardHeader>
        <CardContent>
          {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <Input 
              type="email" 
              placeholder="Email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required
            />
            <Input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
            />
            <Button type="submit" className="w-full h-11 text-base mt-2 shadow-md">Sign In</Button>
          </form>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline transition-all">Register</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
