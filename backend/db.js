// db.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

// ----------------- User Schema -----------------
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 }, 
  role: { 
    type: String, 
    enum: ["patient", "hospital"],
    required: true 
  },
  profilePicture: { type: String, default: null },
  phoneNumber: { type: String, sparse: true },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add indexes for better query performance
userSchema.index({ email: 1, role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// ----------------- Document Schema -----------------
const documentSchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  fileUrl: { type: String, required: true }, // store path or S3 URL
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true }, // in bytes
  mimeType: { type: String, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true }, // patient
  sharedWith: [{ type: Schema.Types.ObjectId, ref: "User" }], // hospitals (array for multiple sharing)
  status: { 
    type: String, 
    enum: ["Pending", "Granted", "Revoked", "Requested", "Denied", "Approved", "Expired"], 
    default: "Pending" 
  },
  uploadedAt: { type: Date, default: Date.now },
  requestReason: String, // reason for document request
  requestedAt: Date, // when the request was made
  expiryDate: Date, // when access expires
  accessCount: { type: Number, default: 0 }, // track how many times accessed
  lastAccessedAt: Date,
  documentType: {
    type: String,
    enum: ["Medical History", "Lab Results", "X-Ray Reports", "Blood Test", "Prescription Records", "Other"],
    required: true
  },
  tags: [String], // for better categorization
  isEncrypted: { type: Boolean, default: false },
  encryptionKey: String, // if encrypted
  version: { type: Number, default: 1 },
  previousVersions: [{ type: Schema.Types.ObjectId, ref: "Document" }]
});

// Add indexes for better query performance
documentSchema.index({ uploadedBy: 1, status: 1 });
documentSchema.index({ sharedWith: 1, status: 1 });
documentSchema.index({ uploadedAt: -1 });
documentSchema.index({ documentType: 1 });
documentSchema.index({ tags: 1 });
documentSchema.index({ expiryDate: 1 });

// ----------------- Audit Log Schema -----------------
const auditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  action: { 
    type: String, 
    enum: ["login", "logout", "upload", "download", "share", "revoke", "request", "approve", "deny"],
    required: true 
  },
  resource: { type: String, required: true }, // what was affected
  resourceId: { type: Schema.Types.ObjectId }, // ID of the affected resource
  ipAddress: String,
  userAgent: String,
  timestamp: { type: Date, default: Date.now },
  details: Schema.Types.Mixed // additional details about the action
});

auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ resourceId: 1 });

// ----------------- Medical Request Schema -----------------
const medicalRequestSchema = new Schema({
  fromHospital: { type: Schema.Types.ObjectId, ref: "User", required: true }, // hospital making request
  toPatient: { type: Schema.Types.ObjectId, ref: "User", required: true }, // patient receiving request
  doctorName: { type: String, required: true },
  hospitalName: { type: String, required: true },
  requestType: { 
    type: String, 
    enum: ["Medical History", "Lab Results", "X-Ray Reports", "Blood Test", "Prescription Records", "Surgery Records", "Allergy Records", "Vaccination Records", "Other"],
    required: true 
  },
  urgency: { 
    type: String, 
    enum: ["low", "medium", "high", "urgent"],
    default: "medium"
  },
  reason: { type: String, required: true }, // detailed reason for request
  status: { 
    type: String, 
    enum: ["Pending", "Approved", "Denied", "Expired"],
    default: "Pending" 
  },
  requestDate: { type: Date, default: Date.now },
  responseDate: Date, // when patient responded
  expiryDate: { type: Date, default: () => new Date(Date.now() + 7*24*60*60*1000) }, // 7 days from creation
  patientResponse: String, // optional message from patient
  hospitalResponse: String, // optional message from hospital
  documentsRequested: [String], // specific document types requested
  documentsShared: [{ type: Schema.Types.ObjectId, ref: "Document" }], // actual documents shared after approval
  accessDuration: { type: Number, default: 30 }, // days of access after approval
  isUrgent: { type: Boolean, default: false },
  followUpRequired: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add indexes for medical requests
medicalRequestSchema.index({ toPatient: 1, status: 1 });
medicalRequestSchema.index({ fromHospital: 1, status: 1 });
medicalRequestSchema.index({ requestDate: -1 });
medicalRequestSchema.index({ urgency: 1, status: 1 });
medicalRequestSchema.index({ expiryDate: 1 });

// ----------------- Models -----------------
const User = mongoose.model("User", userSchema);
const Document = mongoose.model("Document", documentSchema);
const AuditLog = mongoose.model("AuditLog", auditLogSchema);
const MedicalRequest = mongoose.model("MedicalRequest", medicalRequestSchema);

module.exports = { User, Document, AuditLog, MedicalRequest };
