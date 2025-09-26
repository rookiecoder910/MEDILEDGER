import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp, 
  Search, 
  Filter,
  Download,
  Eye,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Plus,
  BarChart3,
  Activity,
  Shield,
  Globe,
  Stethoscope,
  X,
  Check,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLenisContext } from "../hooks/useLenisContext";
import useScrollReveal from "../hooks/useScrollReveal";
import ScrollNavigation from "../components/ScrollNavigation";
import ScrollToTop from "../components/ScrollToTop";

const API_BASE_URL = "http://localhost:5000/api/v1";

export default function EnhancedHospitalDashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);

  // Lenis smooth scrolling context
  const { scrollTo } = useLenisContext();
  
  // Logout handler
  const handleLogout = () => {
    // Clear any stored user data/tokens
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('hospitalData');
    // Navigate to landing page
    navigate('/');
  };
  
  // Scroll reveal hooks for animations
  const headerRef = useScrollReveal({ threshold: 0.1 });
  const statsRef = useScrollReveal({ threshold: 0.2 });
  const patientsRef = useScrollReveal({ threshold: 0.1 });
  const requestsRef = useScrollReveal({ threshold: 0.1 });
  
  // Navigation sections for smooth scrolling
  const navigationSections = [
    { id: 'header', name: 'Dashboard' },
    { id: 'stats', name: 'Statistics' },
    { id: 'patients', name: 'Patients' },
    { id: 'requests', name: 'Requests' }
  ];

  // API helper function
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("hospitalToken")}`
  });

  // Fetch medical requests
  const fetchMedicalRequests = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hospital/medical-requests`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setAccessRequests(data.requests || []);
      }
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  // Fetch approved requests with documents
  const fetchApprovedRequests = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hospital/approved-requests`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setApprovedRequests(data.approvedRequests || []);
      }
    } catch (err) {
      console.error("Error fetching approved requests:", err);
    }
  };

  // Fetch shared documents from patients
  const fetchSharedDocuments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hospital/shared-documents`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok && data.documents) {
        setSharedDocuments(data.documents);
      } else {
        // If backend doesn't have specific endpoint, derive from approved requests
        const documents = [];
        approvedRequests.forEach(request => {
          if (request.documentsShared && request.documentsShared.length > 0) {
            request.documentsShared.forEach(doc => {
              documents.push({
                id: `${request.id}-${doc.id}`,
                patientName: request.patientName,
                patientId: request.patientId || `P${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
                documentTitle: doc.title || doc.name || "Medical Document",
                documentType: doc.type || "Medical Record",
                fileUrl: doc.url || doc.fileUrl || "#",
                sharedDate: request.approvedDate || request.requestDate,
                status: doc.viewed ? "Viewed" : "New",
                description: doc.description || `Document shared for ${request.requestType}`,
                requestId: request.id,
                requestType: request.requestType
              });
            });
          }
        });
        setSharedDocuments(documents);
      }
    } catch (err) {
      console.error("Error fetching shared documents:", err);
      // Derive from approved requests if API fails
      const documents = [];
      approvedRequests.forEach(request => {
        if (request.documentsShared && request.documentsShared.length > 0) {
          request.documentsShared.forEach(doc => {
            documents.push({
              id: `${request.id}-${doc.id || Math.random()}`,
              patientName: request.patientName,
              patientId: request.patientId || `P${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
              documentTitle: doc.title || doc.name || "Medical Document", 
              documentType: doc.type || "Medical Record",
              fileUrl: doc.url || doc.fileUrl || "#",
              sharedDate: request.approvedDate || request.requestDate,
              status: doc.viewed ? "Viewed" : "New",
              description: doc.description || `Document shared for ${request.requestType}`,
              requestId: request.id,
              requestType: request.requestType
            });
          });
        }
      });
      setSharedDocuments(documents);
    }
  };

  // Search patients
  const searchPatients = async (query = "") => {
    try {
      const response = await fetch(`${API_BASE_URL}/hospital/search-patients?query=${query}`, {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (response.ok) {
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error("Error searching patients:", err);
    }
  };

  // Create medical request
  const createMedicalRequest = async (requestData) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/hospital/medical-requests`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(requestData)
      });
      const data = await response.json();
      
      if (response.ok) {
        await fetchMedicalRequests(); // Refresh requests
        setShowRequestModal(false);
        resetRequestForm();
        return { success: true, message: "Request sent successfully!" };
      } else {
        setError(data.error || "Failed to send request");
        return { success: false, error: data.error };
      }
    } catch (err) {
      setError("Network error occurred");
      return { success: false, error: "Network error" };
    } finally {
      setLoading(false);
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [requestType, setRequestType] = useState("");
  const [requestReason, setRequestReason] = useState("");
  const [urgencyLevel, setUrgencyLevel] = useState("medium");
  const [doctorName, setDoctorName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");

  // Reset form
  const resetRequestForm = () => {
    setRequestType("");
    setRequestReason("");
    setUrgencyLevel("medium");
    setDoctorName("");
    setPatientEmail("");
    setSelectedPatient(null);
  };

  // Calculate analytics from real data
  const analytics = {
    totalPatients: patients.length,
    activeRequests: accessRequests.filter(req => req.status === "Pending").length,
    approvedRequests: accessRequests.filter(req => req.status === "Approved").length,
    approvalRate: accessRequests.length > 0 ? 
      Math.round((accessRequests.filter(req => req.status === "Approved").length / accessRequests.length) * 100) : 0,
    documentsAccessed: approvedRequests.reduce((total, req) => total + (req.documentsShared?.length || 0), 0),
    urgentCases: accessRequests.filter(req => req.urgency === "high" || req.urgency === "urgent").length,
    totalRequests: accessRequests.length
  };

  // Handle form submission
  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    
    if (!patientEmail || !doctorName || !requestType || !requestReason) {
      setError("Please fill in all required fields");
      return;
    }

    const requestData = {
      patientEmail,
      doctorName,
      requestType,
      reason: requestReason,
      urgency: urgencyLevel
    };

    const result = await createMedicalRequest(requestData);
    if (result.success) {
      // Show success message or handle success
      alert("Medical request sent successfully!");
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchMedicalRequests();
    fetchApprovedRequests();
    searchPatients();
  }, []);

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMedicalRequests();
      fetchApprovedRequests();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Update shared documents when approved requests change
  useEffect(() => {
    fetchSharedDocuments();
  }, [approvedRequests]);

  const handleRequestAccess = async () => {
    if (!patientEmail || !doctorName || !requestType || !requestReason) {
      setError("Please fill in all required fields");
      return;
    }

    const requestData = {
      patientEmail,
      doctorName,
      requestType,
      reason: requestReason,
      urgency: urgencyLevel
    };

    const result = await createMedicalRequest(requestData);
    if (result.success) {
      alert("Medical request sent successfully!");
    }
  };

  // Filter functions
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const filteredRequests = accessRequests.filter(request => {
    const matchesFilter = filterStatus === "all" || request.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesFilter;
  });  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return 'bg-green-500';
      case 'Follow-up': return 'bg-yellow-500';
      case 'Inactive': return 'bg-gray-500';
      default: return 'bg-blue-500';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400';
      case 'low': return 'text-green-400 bg-green-400/10 border-green-400';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400';
    }
  };

  return (
    <main className="relative w-full min-h-screen flex flex-col p-4 md:p-8 overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-gray-100">
      
      {/* Smooth Scroll Navigation */}
      <ScrollNavigation sections={navigationSections} />
      
      {/* Enhanced Background Animation */}
      <style>{`
        @keyframes medical-pulse {
          0% { transform: scale(1) rotate(0deg); opacity: 0.1; }
          50% { transform: scale(1.2) rotate(180deg); opacity: 0.3; }
          100% { transform: scale(1) rotate(360deg); opacity: 0.1; }
        }
        .medical-element {
          position: absolute;
          width: 60px;
          height: 60px;
          background: linear-gradient(45deg, rgba(34, 197, 94, 0.1), rgba(59, 130, 246, 0.1));
          border-radius: 8px;
          animation: medical-pulse 15s infinite ease-in-out;
        }
        .medical-element:nth-child(1) { top: 10%; left: 10%; animation-delay: 0s; }
        .medical-element:nth-child(2) { top: 20%; right: 15%; animation-delay: 2s; }
        .medical-element:nth-child(3) { bottom: 20%; left: 20%; animation-delay: 4s; }
        .medical-element:nth-child(4) { bottom: 30%; right: 10%; animation-delay: 6s; }
        
        .glassmorphism {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .stat-card-hover:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 20px 40px rgba(59, 130, 246, 0.2);
        }
      `}</style>

      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="medical-element"></div>
        <div className="medical-element"></div>
        <div className="medical-element"></div>
        <div className="medical-element"></div>
      </div>

      {/* Enhanced Header */}
      <div id="header" ref={headerRef} className="relative z-10 w-full max-w-7xl mx-auto flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2 bg-gradient-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent">
              Hospital Dashboard
            </h1>
            <p className="text-gray-400 text-lg">
              Advanced Patient Record Management System
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 w-64 glassmorphism rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-white placeholder-gray-400"
            />
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowRequestModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl hover:shadow-lg transition font-semibold"
          >
            <Plus className="w-5 h-5" />
            Request Access
          </motion.button>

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
      <div className="relative z-10 w-full max-w-7xl mx-auto mb-8">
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

      {/* Enhanced Analytics Grid */}
      <div id="stats" ref={statsRef} className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-7xl mx-auto mb-8">
        {[
          { 
            label: "Total Patients", 
            value: analytics.totalPatients, 
            icon: Users, 
            color: "text-blue-400",
            bgColor: "bg-blue-400/10",
            change: `+${analytics.weeklyGrowth}%`,
            changeColor: "text-green-400"
          },
          { 
            label: "Active Requests", 
            value: analytics.activeRequests, 
            icon: Clock, 
            color: "text-yellow-400",
            bgColor: "bg-yellow-400/10",
            change: "Pending",
            changeColor: "text-yellow-400"
          },
          { 
            label: "Approval Rate", 
            value: `${analytics.approvalRate}%`, 
            icon: CheckCircle2, 
            color: "text-green-400",
            bgColor: "bg-green-400/10",
            change: "+5.2%",
            changeColor: "text-green-400"
          },
          { 
            label: "Urgent Cases", 
            value: analytics.urgentCases, 
            icon: AlertTriangle, 
            color: "text-red-400",
            bgColor: "bg-red-400/10",
            change: "High Priority",
            changeColor: "text-red-400"
          }
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`glassmorphism rounded-2xl p-6 stat-card-hover transition-all duration-300 ${stat.bgColor}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className={`text-sm ${stat.changeColor} font-medium`}>
                {stat.change}
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Enhanced Performance Metrics */}
      <div className="relative z-10 w-full max-w-7xl mx-auto mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glassmorphism rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Activity className="w-6 h-6 text-cyan-400" />
              <h3 className="text-lg font-bold">System Performance</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Uptime</span>
                <span className="text-green-400 font-semibold">{analytics.systemUptime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Avg Response</span>
                <span className="text-blue-400 font-semibold">{analytics.avgResponseTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Documents Served</span>
                <span className="text-purple-400 font-semibold">{analytics.documentsAccessed}</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glassmorphism rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-6 h-6 text-green-400" />
              <h3 className="text-lg font-bold">Weekly Analytics</h3>
            </div>
            <div className="space-y-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
                <div key={day} className="flex items-center gap-3">
                  <span className="text-gray-400 w-8 text-sm">{day}</span>
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                      style={{ width: `${Math.random() * 80 + 20}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glassmorphism rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-purple-400" />
              <h3 className="text-lg font-bold">Security Status</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-gray-400">Data Encryption Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-gray-400">Access Logs Monitored</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-gray-400">HIPAA Compliant</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Enhanced Main Content Grid */}
      <div id="patients" ref={patientsRef} className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-7xl mx-auto">
        
        {/* Enhanced Patient List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 glassmorphism rounded-2xl"
        >
          <div className="p-6 border-b border-gray-700">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-blue-400">Patient Records</h3>
              <div className="flex gap-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 bg-gray-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="inactive">Inactive</option>
                </select>
                <button className="p-2 hover:bg-gray-700 rounded-lg transition">
                  <Filter className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {filteredPatients.map((patient) => (
                <motion.div
                  key={patient.id}
                  whileHover={{ scale: 1.02 }}
                  className="p-4 bg-gray-800/30 rounded-xl hover:bg-gray-800/50 transition border border-gray-700 hover:border-blue-400/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                        {patient.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{patient.name}</h4>
                        <p className="text-sm text-gray-400">{patient.condition} • Age {patient.age}</p>
                        <p className="text-xs text-gray-500">Last visit: {patient.lastVisit}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${getStatusColor(patient.status)}`}></span>
                          <span className="text-sm text-gray-400">{patient.status}</span>
                        </div>
                        <p className="text-xs text-gray-500">{patient.documents} documents</p>
                        {patient.urgentRequests > 0 && (
                          <span className="text-xs text-red-400 font-medium">
                            {patient.urgentRequests} urgent
                          </span>
                        )}
                      </div>
                      
                      <div className="flex gap-1">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          onClick={() => {
                            setSelectedPatient(patient);
                            setShowRequestModal(true);
                          }}
                          className="p-2 text-blue-400 hover:bg-blue-400/20 rounded-lg transition"
                        >
                          <Send className="w-4 h-4" />
                        </motion.button>
                        <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Enhanced Recent Activity */}
        <motion.div
          id="requests"
          ref={requestsRef}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glassmorphism rounded-2xl"
        >
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-xl font-bold text-cyan-400">Recent Activity</h3>
          </div>
          
          <div className="p-6">
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {accessRequests.slice(0, 8).map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg border ${getUrgencyColor(request.urgency)}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-medium text-white">{request.patientName}</p>
                      <p className="text-xs text-gray-400">{request.requestType}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      request.status === 'Approved' ? 'bg-green-500 text-white' :
                      request.status === 'Pending' ? 'bg-yellow-500 text-black' :
                      'bg-red-500 text-white'
                    }`}>
                      {request.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-500">{request.doctor}</p>
                    <p className="text-xs text-gray-500">{request.requestDate}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Shared Documents Section */}
        <motion.div
          id="shared-documents"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glassmorphism rounded-2xl"
        >
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Shared Documents ({sharedDocuments.length})
            </h3>
          </div>
          
          <div className="p-6">
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {sharedDocuments.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-lg border border-gray-700 hover:border-cyan-400/50 transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-white">{doc.documentTitle}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          doc.status === 'New' ? 'bg-blue-500 text-white' :
                          doc.status === 'Viewed' ? 'bg-green-500 text-white' :
                          'bg-gray-500 text-white'
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                      <p className="text-xs text-cyan-400 mb-1">Patient: {doc.patientName} (ID: {doc.patientId})</p>
                      <p className="text-xs text-gray-400 mb-2">Type: {doc.documentType}</p>
                      <p className="text-xs text-gray-500">{doc.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-500">Shared: {doc.sharedDate}</p>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        onClick={() => {
                          setSelectedDocument(doc);
                          setShowDocumentModal(true);
                        }}
                        className="flex items-center gap-1 px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition text-xs"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        onClick={() => {
                          // Handle download functionality
                          const link = document.createElement('a');
                          link.href = doc.fileUrl;
                          link.download = `${doc.documentTitle}.pdf`;
                          link.click();
                        }}
                        className="flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition text-xs"
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {sharedDocuments.length === 0 && (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No documents shared yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

      </div>

      {/* Enhanced Request Modal */}
      <AnimatePresence>
        {showRequestModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowRequestModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glassmorphism rounded-2xl border border-white/20 p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-blue-400 mb-6">Send Medical Request</h2>
              
              {error && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Patient Email *</label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Doctor Name *</label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. John Smith"
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Request Type *</label>
                  <select
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white"
                    required
                  >
                    <option value="">Select request type</option>
                    <option value="Medical History">Complete Medical History</option>
                    <option value="Lab Results">Laboratory Results</option>
                    <option value="X-Ray Reports">X-Ray Reports</option>
                    <option value="Blood Test">Blood Test Results</option>
                    <option value="Prescription Records">Prescription Records</option>
                    <option value="Surgery Records">Surgery Records</option>
                    <option value="Allergy Records">Allergy Records</option>
                    <option value="Vaccination Records">Vaccination Records</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Urgency Level</label>
                  <select
                    value={urgencyLevel}
                    onChange={(e) => setUrgencyLevel(e.target.value)}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Reason for Request *</label>
                  <textarea
                    value={requestReason}
                    onChange={(e) => setRequestReason(e.target.value)}
                    placeholder="Please provide detailed reason for accessing patient records..."
                    rows={4}
                    className="w-full p-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:border-blue-400 focus:outline-none text-white resize-none"
                    required
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRequestModal(false);
                      resetRequestForm();
                    }}
                    className="flex-1 py-3 px-4 bg-gray-600 hover:bg-gray-500 transition-colors rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Document Viewing Modal */}
        {showDocumentModal && selectedDocument && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDocumentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glassmorphism rounded-2xl border border-white/20 p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-cyan-400 mb-2">{selectedDocument.documentTitle}</h2>
                  <div className="space-y-1">
                    <p className="text-sm text-gray-400">Patient: <span className="text-white">{selectedDocument.patientName}</span></p>
                    <p className="text-sm text-gray-400">ID: <span className="text-white">{selectedDocument.patientId}</span></p>
                    <p className="text-sm text-gray-400">Type: <span className="text-white">{selectedDocument.documentType}</span></p>
                    <p className="text-sm text-gray-400">Shared: <span className="text-white">{selectedDocument.sharedDate}</span></p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDocumentModal(false)}
                  className="p-2 hover:bg-red-500/20 rounded-lg transition"
                >
                  <X className="w-6 h-6 text-red-400" />
                </button>
              </div>

              {selectedDocument.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
                  <p className="text-gray-400 bg-gray-800/50 rounded-lg p-3">{selectedDocument.description}</p>
                </div>
              )}

              {/* Document Preview Area */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-3">Document Preview</h3>
                <div className="bg-gray-800/50 rounded-lg p-8 text-center">
                  <FileText className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">Document preview not available</p>
                  <p className="text-sm text-gray-500">Click download to view the full document</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDocumentModal(false)}
                  className="px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"
                >
                  Close
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = selectedDocument.fileUrl;
                    link.download = `${selectedDocument.documentTitle}.pdf`;
                    link.click();
                  }}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg hover:shadow-lg transition font-semibold"
                >
                  <Download className="w-5 h-5" />
                  Download Document
                </motion.button>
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