const { Router } = require("express");
const { Document, User, MedicalRequest } = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { JWT_PATIENT_PASSWORD } = require("../config");


const { verifyToken, requireRole } = require("../middlewares/authMiddleware");

const patientRouter = Router();

// ----------- SIGNUP -----------
patientRouter.post("/signup", async (req, res) => {
  try {
    const { email, password, confirmPassword, role, name } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    if (!["patient", "hospital"].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be patient or hospital" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      role,
      name,
    });

    res.json({ message: "Signup successful", role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------- SIGNIN -----------
patientRouter.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: "patient" });
    if (!user) {
      return res.status(400).json({ error: "Patient not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_PATIENT_PASSWORD,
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

// ----------- UPLOAD DOCUMENT -----------
patientRouter.post(
  "/patient/documents/upload",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const { title, fileUrl } = req.body;
      const doc = new Document({ title, fileUrl, uploadedBy: req.user.id });
      await doc.save();
      res.json({ message: "Patient uploaded their medical report", doc });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- GRANT ACCESS -----------
patientRouter.post(
  "/patient/permission/grant",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const { documentId, hospitalId } = req.body;
      const doc = await Document.findByIdAndUpdate(
        documentId,
        { sharedWith: hospitalId, status: "Granted" },
        { new: true }
      );
      res.json({ message: "Granted hospital access to document", doc });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- REVOKE ACCESS -----------
patientRouter.post(
  "/patient/permissions/revoke",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const { documentId } = req.body;
      const doc = await Document.findByIdAndUpdate(
        documentId,
        { sharedWith: null, status: "Revoked" },
        { new: true }
      );
      res.json({ message: "Revoked hospital access to document", doc });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- FETCH PENDING REQUESTS FOR PATIENT -----------
patientRouter.get(
  "/patient/pending-requests",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const patientId = req.user.id;
      
      const pendingRequests = await Document.find({
        uploadedBy: patientId,
        status: "Requested"
      }).populate("sharedWith", "name email");

      res.json({ 
        message: "Fetched pending requests for patient", 
        requests: pendingRequests 
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- FETCH PATIENT DOCUMENTS -----------
patientRouter.get(
  "/patient/documents",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const docs = await Document.find({ uploadedBy: req.user.id });
      res.json({ message: "Fetched all documents belonging to patient", docs });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- GET MEDICAL REQUESTS FOR PATIENT -----------
patientRouter.get(
  "/medical-requests",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const patientId = req.user.id;
      const { status, page = 1, limit = 10 } = req.query;

      let query = { toPatient: patientId };
      if (status && status !== "all") {
        query.status = status;
      }

      const skip = (page - 1) * limit;
      
      const requests = await MedicalRequest.find(query)
        .populate("fromHospital", "name email")
        .populate("documentsShared", "title documentType fileSize")
        .sort({ requestDate: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await MedicalRequest.countDocuments(query);

      res.json({
        message: "Fetched medical requests for patient",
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

// ----------- APPROVE MEDICAL REQUEST -----------
patientRouter.post(
  "/medical-requests/:requestId/approve",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const { requestId } = req.params;
      const { patientResponse, documentsToShare = [] } = req.body;
      const patientId = req.user.id;

      const medicalRequest = await MedicalRequest.findOne({
        _id: requestId,
        toPatient: patientId,
        status: "Pending"
      });

      if (!medicalRequest) {
        return res.status(404).json({ error: "Medical request not found or already processed" });
      }

      // Get documents to share based on request type and patient selection
      let documentsToShareIds = [];
      if (documentsToShare.length > 0) {
        const documents = await Document.find({
          _id: { $in: documentsToShare },
          uploadedBy: patientId
        });
        documentsToShareIds = documents.map(doc => doc._id);

        // Update document sharing
        await Document.updateMany(
          { _id: { $in: documentsToShareIds } },
          { 
            $addToSet: { sharedWith: medicalRequest.fromHospital },
            status: "Granted"
          }
        );
      }

      // Update medical request
      medicalRequest.status = "Approved";
      medicalRequest.responseDate = new Date();
      medicalRequest.patientResponse = patientResponse;
      medicalRequest.documentsShared = documentsToShareIds;
      await medicalRequest.save();

      await medicalRequest.populate([
        { path: "fromHospital", select: "name email" },
        { path: "documentsShared", select: "title documentType fileSize" }
      ]);

      res.json({
        message: "Medical request approved successfully",
        request: medicalRequest
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- DENY MEDICAL REQUEST -----------
patientRouter.post(
  "/medical-requests/:requestId/deny",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const { requestId } = req.params;
      const { patientResponse } = req.body;
      const patientId = req.user.id;

      const medicalRequest = await MedicalRequest.findOneAndUpdate(
        {
          _id: requestId,
          toPatient: patientId,
          status: "Pending"
        },
        {
          status: "Denied",
          responseDate: new Date(),
          patientResponse
        },
        { new: true }
      ).populate("fromHospital", "name email");

      if (!medicalRequest) {
        return res.status(404).json({ error: "Medical request not found or already processed" });
      }

      res.json({
        message: "Medical request denied",
        request: medicalRequest
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ----------- GET PATIENT'S SHAREABLE DOCUMENTS -----------
patientRouter.get(
  "/shareable-documents",
  verifyToken,
  requireRole("patient"),
  async (req, res) => {
    try {
      const patientId = req.user.id;
      const { documentType } = req.query;

      let query = { uploadedBy: patientId };
      if (documentType && documentType !== "all") {
        query.documentType = documentType;
      }

      const documents = await Document.find(query)
        .select("title documentType fileSize uploadedAt description")
        .sort({ uploadedAt: -1 });

      res.json({
        message: "Fetched shareable documents",
        documents
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = { patientRouter };
