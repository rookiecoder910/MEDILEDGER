import React, { useState } from "react";
import { Upload, FolderOpen, FileText, Clock, Check, X, Send } from "lucide-react";

export default function PatientDashboard() {
  const [pendingRequests, setPendingRequests] = useState([
    {
      id: 1,
      doctorName: "Dr. Smith",
      hospitalName: "City Hospital",
      requestType: "Medical History",
      requestDate: "2025-09-25",
      status: "Pending"
    },
    {
      id: 2,
      doctorName: "Dr. Johnson",
      hospitalName: "General Hospital",
      requestType: "Lab Results",
      requestDate: "2025-09-24",
      status: "Pending"
    }
  ]);

  const [uploadedDocuments, setUploadedDocuments] = useState([
    {
      id: 1,
      title: "Blood Test Results",
      uploadDate: "2025-09-23",
      sharedWith: "Dr. Smith",
      status: "Granted"
    }
  ]);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [documentTitle, setDocumentTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const handleApprove = (requestId) => {
    setPendingRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: "Approved" }
          : req
      )
    );
    
    // Simulate uploading document after approval
    const request = pendingRequests.find(req => req.id === requestId);
    if (request) {
      setUploadedDocuments(prev => [...prev, {
        id: Date.now(),
        title: request.requestType,
        uploadDate: new Date().toISOString().split('T')[0],
        sharedWith: request.doctorName,
        status: "Granted"
      }]);
    }
  };

  const handleDeny = (requestId) => {
    setPendingRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: "Denied" }
          : req
      )
    );
  };

  const handleUpload = () => {
    if (documentTitle && selectedFile) {
      const newDocument = {
        id: Date.now(),
        title: documentTitle,
        uploadDate: new Date().toISOString().split('T')[0],
        sharedWith: "Available for sharing",
        status: "Uploaded"
      };
      
      setUploadedDocuments(prev => [...prev, newDocument]);
      setDocumentTitle("");
      setSelectedFile(null);
      setShowUploadModal(false);
    }
  };

  return (
    <main className="relative w-full min-h-screen flex flex-col items-center p-4 md:p-8 overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-gray-100">
      
      {/* CSS Animations */}
      <style>{`
        @keyframes floating-chain {
          0% { transform: translateY(0) rotate(0deg) translateX(0); opacity: 0.1; }
          50% { transform: translateY(-50px) rotate(10deg) translateX(20px); opacity: 0.2; }
          100% { transform: translateY(0) rotate(0deg) translateX(0); opacity: 0.1; }
        }
        .chain-element {
          position: absolute;
          width: 80px;
          height: 80px;
          background: rgba(200, 200, 200, 0.1);
          border-radius: 50%;
          filter: blur(20px);
          animation: floating-chain 20s infinite ease-in-out;
        }
        .chain-element:nth-child(1) { top: 10%; left: 5%; animation-delay: 0s; width: 100px; height: 100px; }
        .chain-element:nth-child(2) { top: 30%; left: 80%; animation-delay: 2s; }
        .chain-element:nth-child(3) { top: 60%; left: 20%; animation-delay: 4s; width: 120px; height: 120px; }
        .chain-element:nth-child(4) { top: 80%; left: 70%; animation-delay: 6s; }
        .chain-element:nth-child(5) { top: 50%; left: 50%; animation-delay: 8s; width: 90px; height: 90px; }
      `}</style>

      {/* Background Animated Elements */}
      <div className="absolute inset-0 z-0">
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
      </div>

      {/* Dashboard Header */}
      <div className="relative z-10 text-center pt-16 pb-12 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          Patient Dashboard
        </h1>
        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto">
          Manage your health records, access requests, and shared documents — all in one secure place.
        </p>
      </div>

      {/* Pending Requests Section */}
      {pendingRequests.filter(req => req.status === "Pending").length > 0 && (
        <div className="relative z-10 w-full max-w-7xl mb-8">
          <h2 className="text-2xl font-bold mb-6 text-center text-cyan-400">Pending Access Requests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingRequests.filter(req => req.status === "Pending").map((request) => (
              <div key={request.id} className="rounded-2xl shadow-lg border border-yellow-400/30 bg-yellow-400/5 backdrop-blur-sm transform transition-all duration-300 hover:scale-[1.03]">
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-yellow-400" />
                    <span className="text-yellow-400 font-semibold">New Request</span>
                  </div>
                  <h3 className="text-lg font-bold mb-2">{request.doctorName}</h3>
                  <p className="text-gray-300 text-sm mb-1">{request.hospitalName}</p>
                  <p className="text-gray-400 text-sm mb-2">Requesting: {request.requestType}</p>
                  <p className="text-gray-500 text-xs mb-4">Date: {request.requestDate}</p>
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleApprove(request.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-green-600 hover:bg-green-700 rounded-lg transition text-sm font-medium"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button 
                      onClick={() => handleDeny(request.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-red-600 hover:bg-red-700 rounded-lg transition text-sm font-medium"
                    >
                      <X className="w-4 h-4" />
                      Deny
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Cards Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-7xl">
        
        {/* Upload Documents Card */}
        <div className="rounded-2xl shadow-lg border border-white/10 bg-white/5 backdrop-blur-sm transform transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl">
          <div className="text-center py-12 px-6 flex flex-col items-center gap-4">
            <Upload className="w-12 h-12 text-cyan-400" />
            <h3 className="text-xl font-bold">Upload Documents</h3>
            <p className="text-gray-400 text-sm">
              Securely upload and share your medical records with doctors and hospitals.
            </p>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="mt-4 rounded-full px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] transition"
            >
              Upload Now
            </button>
          </div>
        </div>

        {/* Shared Records Card */}
        <div className="rounded-2xl shadow-lg border border-white/10 bg-white/5 backdrop-blur-sm transform transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl">
          <div className="text-center py-12 px-6 flex flex-col items-center gap-4">
            <FolderOpen className="w-12 h-12 text-blue-400" />
            <h3 className="text-xl font-bold">Shared Records ({uploadedDocuments.length})</h3>
            <p className="text-gray-400 text-sm">
              Review and manage the health records you've shared with doctors.
            </p>
            <div className="w-full space-y-2 mt-4">
              {uploadedDocuments.slice(0, 2).map((doc) => (
                <div key={doc.id} className="text-left p-3 bg-white/5 rounded-lg">
                  <p className="text-sm font-medium">{doc.title}</p>
                  <p className="text-xs text-gray-400">Shared with: {doc.sharedWith}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Request Status Card */}
        <div className="rounded-2xl shadow-lg border border-white/10 bg-white/5 backdrop-blur-sm transform transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl">
          <div className="text-center py-12 px-6 flex flex-col items-center gap-4">
            <FileText className="w-12 h-12 text-cyan-400" />
            <h3 className="text-xl font-bold">Request Summary</h3>
            <div className="w-full text-sm space-y-2">
              <div className="flex justify-between p-2 bg-green-500/20 rounded">
                <span>Approved:</span>
                <span className="text-green-400">{pendingRequests.filter(r => r.status === "Approved").length}</span>
              </div>
              <div className="flex justify-between p-2 bg-yellow-500/20 rounded">
                <span>Pending:</span>
                <span className="text-yellow-400">{pendingRequests.filter(r => r.status === "Pending").length}</span>
              </div>
              <div className="flex justify-between p-2 bg-red-500/20 rounded">
                <span>Denied:</span>
                <span className="text-red-400">{pendingRequests.filter(r => r.status === "Denied").length}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl border border-white/20 p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-cyan-400">Upload Document</h2>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Document Title</label>
                <input
                  type="text"
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  placeholder="e.g., Blood Test Results"
                  className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:border-cyan-400 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Select File</label>
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg focus:border-cyan-400 focus:outline-none"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
              </div>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-3 border border-gray-400 text-gray-400 rounded-lg hover:bg-white/10 transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpload}
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Upload
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}