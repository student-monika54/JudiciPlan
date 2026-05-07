"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Circle, Loader2, FileText, Cpu, Brain, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProcessingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filePath = searchParams.get('path');
  const fileUrl = searchParams.get('url');

  const [steps, setSteps] = useState([
    { id: 1, name: 'Upload Complete', status: 'complete', icon: FileText },
    { id: 2, name: 'Text Extraction', status: 'waiting', icon: Zap },
    { id: 3, name: 'Info Extraction', status: 'waiting', icon: Cpu },
    { id: 4, name: 'Action Plan Generation', status: 'waiting', icon: Brain },
  ]);

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!filePath) {
      router.push('/upload');
      return;
    }

    const processWorkflow = async () => {
      try {
        // Step 2: Text Extraction
        updateStepStatus(2, 'loading');
        setProgress(25);
        await new Promise(r => setTimeout(r, 1500));
        updateStepStatus(2, 'complete');
        setProgress(50);

        // Step 3 & 4: Actual API Call to process
        updateStepStatus(3, 'loading');
        const res = await fetch('/api/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filePath, fileUrl }),
        });

        const data = await res.json();
        
        if (data.success) {
          updateStepStatus(3, 'complete');
          setProgress(75);
          updateStepStatus(4, 'loading');
          await new Promise(r => setTimeout(r, 1000));
          updateStepStatus(4, 'complete');
          setProgress(100);
          
          toast.success("Processing complete!");
          setTimeout(() => {
            router.push(`/verify/${data.caseId}`);
          }, 1000);
        } else {
          toast.error(data.error || "Processing failed");
          router.push('/upload');
        }
      } catch (error) {
        console.error("Processing error:", error);
        toast.error("An error occurred during processing");
        router.push('/upload');
      }
    };

    processWorkflow();
  }, [filePath, fileUrl, router]);

  const updateStepStatus = (id, status) => {
    setSteps(prev => prev.map(step => 
      step.id === id ? { ...step, status } : step
    ));
  };

  return (
    <div className="max-w-2xl mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <div className="relative inline-flex items-center justify-center mb-8">
          <div className="h-32 w-32 rounded-full border-4 border-slate-200"></div>
          <div 
            className="absolute h-32 w-32 rounded-full border-4 border-blue-600 transition-all duration-500 ease-out"
            style={{ 
              clipPath: `inset(0 0 0 0)`, 
              strokeDasharray: 400, 
              strokeDashoffset: 400 - (progress * 4) 
            }}
          ></div>
          <span className="absolute text-3xl font-bold text-[#1A365D]">{progress}%</span>
        </div>
        
        <h1 className="text-3xl font-bold text-[#1A365D]">Analyzing Case Files</h1>
        <p className="text-slate-600 mt-2">Our AI models are cross-referencing statutory requirements with the submitted documentation.</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8">
        <div className="space-y-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    step.status === 'complete' ? 'bg-green-100' : 
                    step.status === 'loading' ? 'bg-blue-100' : 'bg-slate-100'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      step.status === 'complete' ? 'text-green-600' : 
                      step.status === 'loading' ? 'text-blue-600' : 'text-slate-400'
                    }`} />
                  </div>
                  <div>
                    <h3 className={`font-semibold ${
                      step.status === 'complete' ? 'text-slate-800' : 
                      step.status === 'loading' ? 'text-[#1A365D]' : 'text-slate-400'
                    }`}>{step.name}</h3>
                    {step.status === 'loading' && <p className="text-xs text-blue-500 animate-pulse">In progress...</p>}
                  </div>
                </div>
                
                {step.status === 'complete' ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                ) : step.status === 'loading' ? (
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-200" />
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="mt-12 text-center text-slate-400 text-sm italic">
        "Synthesis of recommended judicial actions and timeline milestones..."
      </div>
    </div>
  );
}
