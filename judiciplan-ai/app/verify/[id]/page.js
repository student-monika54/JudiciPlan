"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  CheckCircle, 
  XCircle, 
  Edit3, 
  Save, 
  Calendar, 
  Building2, 
  AlertTriangle,
  Star,
  ExternalLink,
  ChevronLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyPage() {
  const { id } = useParams();
  const router = useRouter();
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const res = await fetch(`/api/case/${id}`);
        const data = await res.json();
        if (data.error) {
          toast.error(data.error);
          router.push('/upload');
        } else {
          setCaseData(data);
          setFormData(data.generatedPlan);
        }
      } catch (error) {
        toast.error("Failed to load case data");
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [id, router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleApprove = async () => {
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, verifiedPlan: formData }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Action Plan Approved and Recorded!");
        router.push('/dashboard');
      } else {
        toast.error(data.error || "Approval failed");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1A365D]"></div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-slate-200 rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#1A365D]">Human-in-the-Loop Verification</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Case ID: {id} • <span className="text-emerald-600">Confidence: {caseData.generatedPlan.confidence}%</span></p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${isEditing ? 'bg-amber-50 border-amber-500 text-amber-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            {isEditing ? <><Save className="w-4 h-4" /> <span>Save Changes</span></> : <><Edit3 className="w-4 h-4" /> <span>Edit Plan</span></>}
          </button>
          <button 
            onClick={handleApprove}
            className="flex items-center space-x-2 px-6 py-2 rounded-lg bg-[#1A365D] text-white hover:bg-[#2A4A7F] transition-all shadow-md"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Approve Plan</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* LEFT PANEL: PDF Viewer */}
        <div className="flex-1 bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-inner">
          <iframe 
            src={caseData.fileUrl} 
            className="w-full h-full border-none"
            title="Judgment PDF Viewer"
          />
        </div>

        {/* RIGHT PANEL: Generated Plan Form */}
        <div className="w-[450px] bg-white rounded-xl border border-slate-200 shadow-lg flex flex-col overflow-hidden">
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-800">Generated Action Plan</h3>
                <div className="flex items-center">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className={`w-3 h-3 ${i <= (caseData.generatedPlan.confidence / 20) ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                  ))}
                </div>
              </div>
              <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${caseData.generatedPlan.confidence}%` }}></div>
              </div>
            </div>

            <section className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Case Title</label>
                <input 
                  type="text" 
                  name="title" 
                  value={caseData.extractedInfo.title} 
                  disabled
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Action Type</label>
                  <select 
                    name="actionType"
                    value={formData.actionType}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-3 py-2 border rounded-lg text-sm ${isEditing ? 'bg-white border-blue-400' : 'bg-slate-50 border-slate-200 cursor-not-allowed'}`}
                  >
                    <option value="Compliance">Compliance</option>
                    <option value="Appeal">Appeal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                  <select 
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-3 py-2 border rounded-lg text-sm font-bold ${
                      formData.priority === 'High' ? 'text-red-600' : formData.priority === 'Medium' ? 'text-amber-600' : 'text-emerald-600'
                    } ${isEditing ? 'bg-white border-blue-400' : 'bg-slate-50 border-slate-200 cursor-not-allowed'}`}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Responsible Dept.</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm ${isEditing ? 'bg-white border-blue-400' : 'bg-slate-50 border-slate-200 cursor-not-allowed'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Compliance Deadline</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm ${isEditing ? 'bg-white border-blue-400' : 'bg-slate-50 border-slate-200 cursor-not-allowed'}`}
                  />
                </div>
              </div>
            </section>

            <section className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <div className="flex items-center space-x-2 mb-2 text-blue-700">
                <AlertTriangle className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase">Detected Directives</h4>
              </div>
              <ul className="space-y-3">
                {caseData.extractedInfo.directives.slice(0, 3).map((d, i) => (
                  <li key={i} className="text-xs text-slate-600 bg-white p-2 rounded border border-blue-100 shadow-sm leading-relaxed">
                    "{d}"
                  </li>
                ))}
              </ul>
            </section>
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200">
            <button 
              onClick={() => router.push('/upload')}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-all text-sm font-medium"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject Extraction</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
