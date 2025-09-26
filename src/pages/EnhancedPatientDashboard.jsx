import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Upload, 
  FolderOpen, 
  FileText, 
  Clock, 
  Check, 
  X, 
  Send, 
  Bell, 
  Search,
  Filter,
  Download,
  Eye,
  Share2,
  AlertTriangle,
  CheckCircle2,
  Timer,
  Calendar,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLenisContext } from "../hooks/useLenisContext";
import useScrollReveal from "../hooks/useScrollReveal";
import ScrollNavigation from "../components/ScrollNavigation";
import ScrollToTop from "../components/ScrollToTop";
import { ScrollProgressBar } from "../components/AdvancedLenisFeatures";
import { ScrollControlledCounter } from "../components/ScrollAnimations";

const API_BASE_URL = "http://localhost:5000/api/v1";

export default function EnhancedPatientDashboard() {
  const navigate = useNavigate();
  const [pendingRequests, setPendingRequests] = useState([]);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [shareableDocuments, setShareableDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Lenis smooth scrolling context
  const { scrollTo } = useLenisContext();
  
  // Logout handler
  const handleLogout = () => {
    // Clear any stored user data/tokens
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    // Navigate to landing page
    navigate('/');
  };
  
  // Scroll reveal hooks for animations
  const headerRef = useScrollReveal({ threshold: 0.1 });
  const statsRef = useScrollReveal({ threshold: 0.2 });
  const requestsRef = useScrollReveal({ threshold: 0.1 });
  const documentsRef = useScrollReveal({ threshold: 0.1 });
  
  // Navigation sections for smooth scrolling
  const navigationSections = [
    { id: 'header', name: 'Dashboard' },
    { id: 'stats', name: 'Statistics' },
    { id: 'requests', name: 'Requests' },
    { id: 'documents', name: 'Documents' }
  ];

  // API helper function
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("patientToken")}`
  });

  // Fetch medical requests for patient
  const fetchMedicalRequests = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/medical-requests?status=Pending`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setPendingRequests(data.requests || []);
      }
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  // Fetch shareable documents
  const fetchShareableDocuments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/shareable-documents`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setShareableDocuments(data.documents || []);
      }
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  // Approve medical request
  const approveMedicalRequest = async (requestId, documentsToShare = [], patientResponse = "") => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/patient/medical-requests/${requestId}/approve`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          documentsToShare,
          patientResponse
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        await fetchMedicalRequests(); // Refresh requests
        return { success: true, message: "Request approved successfully!" };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: "Network error occurred" };
    } finally {
      setLoading(false);
    }
  };

  // Deny medical request
  const denyMedicalRequest = async (requestId, patientResponse = "") => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/patient/medical-requests/${requestId}/deny`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          patientResponse
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        await fetchMedicalRequests(); // Refresh requests
        return { success: true, message: "Request denied successfully!" };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: "Network error occurred" };
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchMedicalRequests();
    fetchShareableDocuments();
  }, []);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [documentTitle, setDocumentTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentType, setDocumentType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [patientResponse, setPatientResponse] = useState("");
  const [notifications, setNotifications] = useState([]);

  // Handle approve request with document selection
  const handleApprove = useCallback(async (request) => {
    setCurrentRequest(request);
    setShowApprovalModal(true);
  }, []);

  // Handle deny request
  const handleDeny = useCallback(async (requestId) => {
    const reason = prompt("Please provide a reason for denial (optional):");
    const result = await denyMedicalRequest(requestId, reason || "");
    if (result.success) {
      alert("Request denied successfully");
    } else {
      alert("Error denying request: " + result.error);
    }
  }, []);

  // Submit approval with selected documents
  const submitApproval = async () => {
    if (!currentRequest) return;
    
    const result = await approveMedicalRequest(
      currentRequest._id,
      selectedDocuments,
      patientResponse
    );
    
    if (result.success) {
      alert("Request approved successfully!");
      setShowApprovalModal(false);
      setCurrentRequest(null);
      setSelectedDocuments([]);
      setPatientResponse("");
    } else {
      alert("Error approving request: " + result.error);
    }
  };

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMedicalRequests();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleUpload = useCallback(() => {
    if (documentTitle && selectedFile && documentType) {
      const newDocument = {
        id: Date.now(),
        title: documentTitle,
        uploadDate: new Date().toISOString().split('T')[0],
        sharedWith: "Available for sharing",
        status: "Uploaded",
        type: documentType,
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        lastAccessed: "Never"
      };
      
      setUploadedDocuments(prev => [...prev, newDocument]);
      setDocumentTitle("");
      setSelectedFile(null);
      setDocumentType("");
      setShowUploadModal(false);
    }
  }, [documentTitle, selectedFile, documentType]);

  // Filter functions
  const filteredRequests = pendingRequests.filter(req => {
    const matchesSearch = req.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         req.hospitalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         req.requestType?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || req.status?.toLowerCase() === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'high': 
      case 'urgent': return 'border-red-400 bg-red-400/10';
      case 'medium': return 'border-yellow-400 bg-yellow-400/10';
      case 'low': return 'border-green-400 bg-green-400/10';
      default: return 'border-gray-400 bg-gray-400/10';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Approved': return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'Denied': return <X className="w-4 h-4 text-red-400" />;
      case 'Pending': return <Timer className="w-4 h-4 text-yellow-400" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <main className="relative w-full min-h-screen flex flex-col items-center p-4 md:p-8 overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-gray-100">
      
      {/* Scroll Progress Bar */}
      <ScrollProgressBar />
      
      {/* Smooth Scroll Navigation */}
      <ScrollNavigation sections={navigationSections} />
      
      {/* Enhanced CSS Animations */}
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
          background: linear-gradient(45deg, rgba(6, 182, 212, 0.1), rgba(59, 130, 246, 0.1));
          border-radius: 50%;
          filter: blur(20px);
          animation: floating-chain 20s infinite ease-in-out;
        }
        .chain-element:nth-child(1) { top: 10%; left: 5%; animation-delay: 0s; width: 100px; height: 100px; }
        .chain-element:nth-child(2) { top: 30%; left: 80%; animation-delay: 2s; }
        .chain-element:nth-child(3) { top: 60%; left: 20%; animation-delay: 4s; width: 120px; height: 120px; }
        .chain-element:nth-child(4) { top: 80%; left: 70%; animation-delay: 6s; }
        .chain-element:nth-child(5) { top: 50%; left: 50%; animation-delay: 8s; width: 90px; height: 90px; }
        
        .glassmorphism {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .notification-badge {
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* Background Animated Elements */}
      <div className="absolute inset-0 z-0">
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
        <div className="chain-element"></div>
      </div>

      {/* Enhanced Header with Notifications */}
      <div id="header" ref={headerRef} className="relative z-10 w-full max-w-7xl flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Patient Dashboard
          </h1>
          <p className="text-gray-400 text-lg">
            Manage your health records securely
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button className="p-3 glassmorphism rounded-xl hover:bg-white/10 transition-all">
              <Bell className="w-6 h-6" />
              {notifications.filter(n => n.unread).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center notification-badge">
                  {notifications.filter(n => n.unread).length}
                </span>
              )}
            </button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 glassmorphism rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white placeholder-gray-400"
            />
          </div>

          {/* Logout Button */}
          <button 
            onClick={handleLogout}
            className="p-3 glassmorphism rounded-xl hover:bg-red-500/20 transition-all group flex items-center gap-2"
            title="Logout"
          >
            <LogOut className="w-6 h-6 text-red-400 group-hover:text-red-300 transition-colors" />
            <span className="text-red-400 group-hover:text-red-300 font-medium hidden sm:block">
              Logout
            </span>
          </button>
        </div>
      </div>

      {/* Enhanced Stylish Line Separator */}
      <div className="relative z-10 w-full max-w-7xl mb-8">
        <div className="relative flex items-center">
          {/* Left decorative line */}
          <div className="flex-1 h-0.5 bg-gradient-to-r from-transparent via-red-400/60 to-red-400/80"></div>
          
          {/* Center decorative element */}
          <div className="mx-6 flex items-center space-x-3">
            <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse shadow-lg shadow-red-400/50"></div>
            <div className="w-4 h-0.5 bg-gradient-to-r from-red-400 to-red-500"></div>
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50" style={{ animationDelay: '0.3s' }}></div>
            <div className="w-4 h-0.5 bg-gradient-to-r from-red-500 to-red-400"></div>
            <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse shadow-lg shadow-red-400/50" style={{ animationDelay: '0.6s' }}></div>
          </div>
          
          {/* Right decorative line */}
          <div className="flex-1 h-0.5 bg-gradient-to-l from-transparent via-red-400/60 to-red-400/80"></div>
        </div>
        
        {/* Additional subtle glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-400/10 to-transparent blur-sm"></div>
      </div>

      {/* Enhanced Stats Cards */}
      <div id="stats" ref={statsRef} className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-7xl mb-8">
        {[
          { label: "Total Documents", value: uploadedDocuments.length, icon: FileText, color: "text-blue-400" },
          { label: "Pending Requests", value: pendingRequests.filter(r => r.status === "Pending").length, icon: Clock, color: "text-yellow-400" },
          { label: "Approved Today", value: pendingRequests.filter(r => r.status === "Approved").length, icon: CheckCircle2, color: "text-green-400" },
          { label: "Total Shares", value: uploadedDocuments.filter(d => d.status === "Granted").length, icon: Share2, color: "text-cyan-400" }
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glassmorphism rounded-2xl p-6 hover:bg-white/10 transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-white">
                  <ScrollControlledCounter 
                    from={0}
                    to={stat.value}
                    duration={1500}
                    className="text-3xl font-bold text-white"
                  />
                </p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Enhanced Pending Requests Section */}
      <AnimatePresence>
        {filteredRequests.filter(req => req.status === "Pending").length > 0 && (
          <motion.div
            id="requests"
            ref={requestsRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative z-10 w-full max-w-7xl mb-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6" />
                Pending Access Requests ({filteredRequests.filter(req => req.status === "Pending").length})
              </h2>
              
              <div className="flex gap-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 glassmorphism rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="denied">Denied</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRequests.filter(req => req.status === "Pending").map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`rounded-2xl shadow-xl glassmorphism transform transition-all duration-300 hover:scale-[1.02] ${getUrgencyColor(request.urgency)}`}
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(request.status)}
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          request.urgency === 'high' ? 'bg-red-500 text-white' :
                          request.urgency === 'medium' ? 'bg-yellow-500 text-black' :
                          'bg-green-500 text-white'
                        }`}>
                          {request.urgency} priority
                        </span>
                      </div>
                      <Calendar className="w-4 h-4 text-gray-400" />
                    </div>
                    
                    <h3 className="text-lg font-bold mb-2">{request.doctorName}</h3>
                    <p className="text-gray-300 text-sm mb-1">{request.hospitalName}</p>
                    <p className="text-gray-400 text-sm mb-2">Requesting: {request.requestType}</p>
                    <p className="text-gray-500 text-xs mb-3">Date: {request.requestDate}</p>
                    
                    {request.reason && (
                      <div className="mb-4 p-3 bg-gray-800/50 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1">Reason:</p>
                        <p className="text-sm text-gray-300">{request.reason}</p>
                      </div>
                    )}
                    
                    <div className="flex gap-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleApprove(request)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-green-600 hover:bg-green-700 rounded-lg transition text-sm font-medium"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDeny(request._id)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-red-600 hover:bg-red-700 rounded-lg transition text-sm font-medium"
                      >
                        <X className="w-4 h-4" />
                        Deny
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Main Cards Grid */}
      <div id="documents" ref={documentsRef} className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-7xl">
        
        {/* Enhanced Upload Documents Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="glassmorphism rounded-2xl shadow-xl transform transition-all duration-300"
        >
          <div className="text-center py-12 px-6 flex flex-col items-center gap-4">
            <div className="p-4 bg-cyan-400/20 rounded-full">
              <Upload className="w-12 h-12 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold">Upload Documents</h3>
            <p className="text-gray-400 text-sm">
              Securely upload and share your medical records with healthcare providers.
            </p>
            <div className="flex gap-2 text-xs text-gray-500">
              <span>• PDF, DOCX, JPG</span>
              <span>• Max 10MB</span>
              <span>• Encrypted</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowUploadModal(true)}
              className="mt-4 rounded-full px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-md hover:shadow-lg transition"
            >
              Upload Now
            </motion.button>
          </div>
        </motion.div>

        {/* Enhanced Shared Records Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="glassmorphism rounded-2xl shadow-xl transform transition-all duration-300"
        >
          <div className="py-12 px-6 flex flex-col items-center gap-4">
            <div className="p-4 bg-blue-400/20 rounded-full">
              <FolderOpen className="w-12 h-12 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold">Shared Records ({uploadedDocuments.length})</h3>
            <p className="text-gray-400 text-sm text-center">
              Review and manage the health records you've shared with doctors.
            </p>
            
            <div className="w-full space-y-2 mt-4 max-h-40 overflow-y-auto">
              {uploadedDocuments.slice(0, 3).map((doc) => (
                <div key={doc.id} className="text-left p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{doc.title}</p>
                      <p className="text-xs text-gray-400">Shared with: {doc.sharedWith}</p>
                      <p className="text-xs text-gray-500">{doc.size} • {doc.lastAccessed}</p>
                    </div>
                    <div className="flex gap-1">
                      <Eye className="w-3 h-3 text-gray-400 hover:text-white cursor-pointer" />
                      <Download className="w-3 h-3 text-gray-400 hover:text-white cursor-pointer" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {uploadedDocuments.length > 3 && (
              <p className="text-xs text-gray-400">+{uploadedDocuments.length - 3} more documents</p>
            )}
          </div>
        </motion.div>

        {/* Enhanced Request Status Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="glassmorphism rounded-2xl shadow-xl transform transition-all duration-300"
        >
          <div className="text-center py-12 px-6 flex flex-col items-center gap-4">
            <div className="p-4 bg-purple-400/20 rounded-full">
              <FileText className="w-12 h-12 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold">Request Analytics</h3>
            <div className="w-full text-sm space-y-3">
              {[
                { label: "Approved", count: pendingRequests.filter(r => r.status === "Approved").length, color: "bg-green-500" },
                { label: "Pending", count: pendingRequests.filter(r => r.status === "Pending").length, color: "bg-yellow-500" },
                { label: "Denied", count: pendingRequests.filter(r => r.status === "Denied").length, color: "bg-red-500" }
              ].map((stat, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${stat.color}`}></div>
                    <span className="text-gray-300">{stat.label}</span>
                  </div>
                  <span className="font-bold text-white">{stat.count}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-4 p-3 bg-cyan-400/10 rounded-lg w-full">
              <p className="text-xs text-cyan-400 font-medium">Response Rate</p>
              <p className="text-lg font-bold text-white">
                {pendingRequests.length > 0 
                  ? Math.round((pendingRequests.filter(r => r.status !== "Pending").length / pendingRequests.length) * 100) 
                  : 0}%
              </p>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Enhanced Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glassmorphism rounded-2xl border border-white/20 p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-cyan-400">Upload Document</h2>
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-white transition"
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
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-cyan-400 focus:outline-none text-white placeholder-gray-400"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Document Type</label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-cyan-400 focus:outline-none text-white"
                  >
                    <option value="">Select type</option>
                    <option value="Medical History">Medical History</option>
                    <option value="Lab Results">Lab Results</option>
                    <option value="X-Ray Reports">X-Ray Reports</option>
                    <option value="Blood Test">Blood Test</option>
                    <option value="Prescription Records">Prescription Records</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Select File</label>
                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-cyan-400 transition">
                    <input
                      type="file"
                      onChange={(e) => setSelectedFile(e.target.files[0])}
                      className="hidden"
                      id="file-upload"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400">Click to upload or drag and drop</p>
                      <p className="text-xs text-gray-500 mt-1">PDF, DOCX, JPG (max 10MB)</p>
                    </label>
                    {selectedFile && (
                      <div className="mt-2 p-2 bg-gray-800/50 rounded">
                        <p className="text-sm text-white">{selectedFile.name}</p>
                        <p className="text-xs text-gray-400">{(selectedFile.size / (1024 * 1024)).toFixed(1)} MB</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 py-3 border border-gray-400 text-gray-400 rounded-lg hover:bg-gray-700/50 transition"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleUpload}
                    disabled={!documentTitle || !selectedFile || !documentType}
                    className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    Upload
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Approval Modal for Document Selection */}
      <AnimatePresence>
        {showApprovalModal && currentRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowApprovalModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glassmorphism rounded-2xl border border-white/20 p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-blue-400 mb-6">
                Approve Request from {currentRequest.doctorName}
              </h2>
              
              <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">{currentRequest.hospitalName}</h3>
                <p className="text-gray-300">Requesting: {currentRequest.requestType}</p>
                <p className="text-gray-400 text-sm">Urgency: {currentRequest.urgency}</p>
                <p className="text-gray-400 text-sm mt-2">{currentRequest.reason}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Select Documents to Share:</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {shareableDocuments.length > 0 ? (
                    shareableDocuments.map((doc) => (
                      <label key={doc._id} className="flex items-center gap-3 p-3 bg-gray-800/30 rounded-lg cursor-pointer hover:bg-gray-800/50">
                        <input
                          type="checkbox"
                          checked={selectedDocuments.includes(doc._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedDocuments(prev => [...prev, doc._id]);
                            } else {
                              setSelectedDocuments(prev => prev.filter(id => id !== doc._id));
                            }
                          }}
                          className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <FileText className="w-5 h-5 text-blue-400" />
                        <div>
                          <p className="text-white">{doc.title}</p>
                          <p className="text-gray-400 text-sm">{doc.documentType} • {doc.fileSize}</p>
                        </div>
                      </label>
                    ))
                  ) : (
                    <p className="text-gray-400 text-center py-4">No documents available to share</p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Response Message (Optional)</label>
                <textarea
                  value={patientResponse}
                  onChange={(e) => setPatientResponse(e.target.value)}
                  placeholder="Add a message for the doctor..."
                  rows={3}
                  className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white resize-none"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowApprovalModal(false);
                    setCurrentRequest(null);
                    setSelectedDocuments([]);
                    setPatientResponse("");
                  }}
                  className="flex-1 py-3 px-4 bg-gray-600 hover:bg-gray-500 transition-colors rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitApproval}
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transition-all rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Approve & Share
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smooth Scroll to Top Button */}
      <ScrollToTop />
    </main>
  );
}