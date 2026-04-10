import { ShaderAnimation } from "../components/ui/shader-animation";
import { Link } from "react-router-dom";

export default function Intro() {
  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black selection:bg-white/30">
      <div className="absolute inset-0 z-0">
         <ShaderAnimation />
      </div>
      
      <div className="relative z-10 flex flex-col items-center gap-8 animate-in fade-in duration-1000 zoom-in-95">
        <h1 className="text-center text-7xl md:text-9xl leading-none font-extrabold tracking-tighter whitespace-pre-wrap text-white drop-shadow-2xl">
          SeaMATE
        </h1>
        <p className="text-white/80 text-lg md:text-xl font-medium tracking-wide max-w-lg text-center drop-shadow-md">
          The autonomous AI architect that formalizes thoughts into precise engineering requirements and architecture diagrams.
        </p>
        <Link 
          to="/dashboard"
          className="mt-8 px-8 py-4 bg-white text-black font-bold tracking-widest uppercase rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all text-sm"
        >
          Enter Workspace
        </Link>
      </div>
    </div>
  )
}
