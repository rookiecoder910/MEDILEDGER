const { Router } = require("express");
const { Document, User, MedicalRequest } = require("../db"); 
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { JWT_HOSPITAL_PASSWORD } = require("../config");
const { authMiddleware } = require("../middlewares/authMiddleware");

const hospitalRouter = Router();

// ----------------- SIGNUP -----------------
hospitalRouter.post("/signup", async (req, res) => {
  try {
    const { email, password, confirmPassword, name } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      role: "hospital",
      name,
    });

    res.json({ message: "Signup successful", role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------- SIGNIN -----------------
hospitalRouter.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: "hospital" });
    if (!user) {
      return res.status(400).json({ error: "Hospital not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_HOSPITAL_PASSWORD,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Signin successful",
      token,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------- REQUEST ACCESS TO SPECIFIC PATIENT DOCUMENT -----------------
hospitalRouter.post(
  "/hospital/request-patient-document",
  authMiddleware(["hospital"]), 
  async (req, res) => {
    try {
      const { patientEmail, documentType, reason } = req.body;
      const hospitalId = req.user.id;

      // Find patient by email
      const patient = await User.findOne({ email: patientEmail, role: "patient" });
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }

      // Create a new document request
      const newRequest = new Document({
        title: documentType,
        uploadedBy: patient._id,
        sharedWith: hospitalId,
        status: "Requested",
        requestReason: reason,
        requestedAt: new Date()
      });

      await newRequest.save();

      res.json({ 
        message: `Document request sent to ${patientEmail}`, 
        request: newRequest 
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- REQUEST ACCESS -----------------
hospitalRouter.post(
  "/hospital/requests",
  authMiddleware(["hospital"]), // ✅ Only hospitals allowed
  async (req, res) => {
    try {
      const { documentId } = req.body;
      const hospitalId = req.user.id; // ✅ Extracted from token

      const doc = await Document.findById(documentId);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }

      doc.status = "Requested";
      doc.sharedWith = hospitalId;
      await doc.save();

      res.json({ message: "Requested access to document", doc });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- FETCH GRANTED DOCUMENTS -----------------
hospitalRouter.get(
  "/hospital/documents",
  authMiddleware(["hospital"]), // ✅ Only logged-in hospitals
  async (req, res) => {
    try {
      const hospitalId = req.user.id;

      const docs = await Document.find({
        sharedWith: hospitalId,
        status: "Granted",
      }).populate("uploadedBy", "name email");

      res.json({ message: "Fetched granted documents for hospital", docs });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- CREATE MEDICAL REQUEST -----------------
hospitalRouter.post(
  "/medical-requests",
  authMiddleware(["hospital"]),
  async (req, res) => {
    try {
      const {
        patientEmail,
        doctorName,
        requestType,
        reason,
        urgency = "medium",
        documentsRequested = [],
        accessDuration = 30
      } = req.body;

      const hospitalId = req.user.id;
      const hospital = await User.findById(hospitalId);

      // Find patient by email
      const patient = await User.findOne({ email: patientEmail, role: "patient" });
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }

      // Create medical request
      const medicalRequest = await MedicalRequest.create({
        fromHospital: hospitalId,
        toPatient: patient._id,
        doctorName,
        hospitalName: hospital.name,
        requestType,
        reason,
        urgency,
        documentsRequested,
        accessDuration,
        isUrgent: urgency === "urgent" || urgency === "high"
      });

      await medicalRequest.populate([
        { path: "fromHospital", select: "name email" },
        { path: "toPatient", select: "name email" }
      ]);

      res.json({ 
        message: "Medical request created successfully", 
        request: medicalRequest 
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- GET HOSPITAL'S REQUESTS -----------------
hospitalRouter.get(
  "/medical-requests",
  authMiddleware(["hospital"]),
  async (req, res) => {
    try {
      const hospitalId = req.user.id;
      const { status, page = 1, limit = 10 } = req.query;

      let query = { fromHospital: hospitalId };
      if (status && status !== "all") {
        query.status = status;
      }

      const skip = (page - 1) * limit;
      
      const requests = await MedicalRequest.find(query)
        .populate("toPatient", "name email")
        .populate("documentsShared", "title documentType fileSize")
        .sort({ requestDate: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await MedicalRequest.countDocuments(query);

      res.json({
        message: "Fetched hospital's medical requests",
        requests,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalRequests: total,
          hasMore: skip + requests.length < total
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- GET APPROVED REQUESTS WITH DOCUMENTS -----------------
hospitalRouter.get(
  "/approved-requests",
  authMiddleware(["hospital"]),
  async (req, res) => {
    try {
      const hospitalId = req.user.id;

      const approvedRequests = await MedicalRequest.find({
        fromHospital: hospitalId,
        status: "Approved"
      })
        .populate("toPatient", "name email")
        .populate("documentsShared", "title documentType fileSize fileUrl uploadedAt")
        .sort({ responseDate: -1 });

      res.json({
        message: "Fetched approved requests with documents",
        approvedRequests
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------------- SEARCH PATIENTS -----------------
hospitalRouter.get(
  "/search-patients",
  authMiddleware(["hospital"]),
  async (req, res) => {
    try {
      const { query = "", page = 1, limit = 10 } = req.query;
      
      const searchQuery = {
        role: "patient",
        $or: [
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } }
        ]
      };

      const skip = (page - 1) * limit;
      
      const patients = await User.find(searchQuery)
        .select("name email createdAt")
        .sort({ name: 1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await User.countDocuments(searchQuery);

      res.json({
        message: "Searched patients successfully",
        patients,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalPatients: total,
          hasMore: skip + patients.length < total
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = { hospitalRouter };
