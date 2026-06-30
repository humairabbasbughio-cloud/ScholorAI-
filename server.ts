/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { 
  User, 
  UserRole, 
  PaperStatus, 
  Submission, 
  Conference, 
  AuditLog, 
  EmailLog, 
  Notification, 
  DiscussionMessage, 
  Institution,
  ReviewReport,
  PaperFile,
  PaperVersion
} from "./src/types";

dotenv.config();

// Create the db directory if it doesn't exist
const DB_DIR = path.join(process.cwd(), "src", "db");
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}
const DB_FILE = path.join(DB_DIR, "store.json");

// System-wide seed data
const initialUsers: User[] = [
  {
    id: "user-admin",
    name: "Dr. Sarah Jenkins",
    email: "admin@researchplatform.org",
    affiliation: "Stanford University",
    role: UserRole.SUPER_ADMIN,
    orcid: "0000-0002-1825-0097",
    twoFactorEnabled: true
  },
  {
    id: "user-chair",
    name: "Prof. Arthur Vance",
    email: "chair@researchplatform.org",
    affiliation: "MIT",
    role: UserRole.CHAIR,
    orcid: "0000-0001-5124-3329",
    twoFactorEnabled: false
  },
  {
    id: "user-editor",
    name: "Prof. Sophia Dubois",
    email: "editor@researchplatform.org",
    affiliation: "INRIA",
    role: UserRole.EDITORIAL_BOARD,
    orcid: "0000-0003-9988-1122",
    twoFactorEnabled: false
  },
  {
    id: "user-reviewer1",
    name: "Dr. Emily Chen",
    email: "reviewer1@researchplatform.org",
    affiliation: "UC Berkeley",
    role: UserRole.REVIEWER,
    orcid: "0000-0002-3344-5566",
    twoFactorEnabled: true
  },
  {
    id: "user-reviewer2",
    name: "Dr. Marcus Aurelius",
    email: "reviewer2@researchplatform.org",
    affiliation: "University of Rome",
    role: UserRole.REVIEWER,
    orcid: "0000-0002-9988-7766",
    twoFactorEnabled: false
  },
  {
    id: "user-author",
    name: "Humair Abbas Bughio",
    email: "humairabbasbughio@gmail.com",
    affiliation: "Quaid-e-Awam University",
    role: UserRole.AUTHOR,
    orcid: "0000-0001-8877-6655",
    twoFactorEnabled: false
  },
  {
    id: "user-committee",
    name: "Prof. Robert Frost",
    email: "committee@researchplatform.org",
    affiliation: "Oxford University",
    role: UserRole.COMMITTEE,
    orcid: "0000-0001-3322-1100",
    twoFactorEnabled: false
  }
];

const initialInstitutions: Institution[] = [
  { id: "inst-1", name: "Stanford University", country: "United States", domain: "stanford.edu" },
  { id: "inst-2", name: "MIT", country: "United States", domain: "mit.edu" },
  { id: "inst-3", name: "UC Berkeley", country: "United States", domain: "berkeley.edu" },
  { id: "inst-4", name: "Quaid-e-Awam University", country: "Pakistan", domain: "quest.edu.pk" },
  { id: "inst-5", name: "Oxford University", country: "United Kingdom", domain: "ox.ac.uk" }
];

const initialConferences: Conference[] = [
  {
    id: "conf-aicon",
    title: "International Conference on Artificial Intelligence and Society",
    acronym: "AI-CON 2026",
    description: "The premier multi-disciplinary conference focusing on AI developments, ethics, social impacts, and industrial applications.",
    organizer: "AI Research Association",
    status: "Active",
    isDoubleBlind: true,
    acceptanceRate: "18.5%",
    submissionsCount: 142,
    tracks: [
      { id: "track-1", name: "Deep Learning Applications", description: "Novel networks and applications in computer vision, NLP, and climate science." },
      { id: "track-2", name: "AI Ethics & Fairness", description: "Bias, transparency, accountability, and legal frameworks in AI systems." },
      { id: "track-3", name: "Human-AI Collaboration", description: "Interactive machine learning, explainability, and interface design." }
    ],
    deadlines: [
      { id: "dl-1", title: "Paper Submission Deadline", date: "2026-07-15T23:59:59Z", description: "Strict deadline for full-paper submissions." },
      { id: "dl-2", title: "Review Completion", date: "2026-08-10T23:59:59Z", description: "Reviewers submit evaluations." },
      { id: "dl-3", title: "Author Notification", date: "2026-08-25T23:59:59Z", description: "Decisions sent to authors." },
      { id: "dl-4", title: "Camera-Ready Submission", date: "2026-09-10T23:59:59Z", description: "Final publication-ready version." }
    ],
    reviewCriteria: [
      { id: "crit-orig", name: "Originality", minScore: 1, maxScore: 10, description: "Is the work original and non-plagiarized?" },
      { id: "crit-nov", name: "Novelty", minScore: 1, maxScore: 10, description: "Does it advance the state of the art?" },
      { id: "crit-tech", name: "Technical Quality", minScore: 1, maxScore: 10, description: "Is the mathematical/empirical support correct?" },
      { id: "crit-meth", name: "Methodology", minScore: 1, maxScore: 10, description: "Is the scientific approach sound?" },
      { id: "crit-pres", name: "Presentation", minScore: 1, maxScore: 10, description: "Is the formatting, language, and structure clear?" }
    ]
  },
  {
    id: "conf-gcss",
    title: "Global Cyber Security Symposium",
    acronym: "GCSS 2026",
    description: "Annual gathering of cybersecurity scientists, cryptographers, security engineers, and policy researchers.",
    organizer: "IEEE Cybersecurity Council",
    status: "Active",
    isDoubleBlind: true,
    acceptanceRate: "22.1%",
    submissionsCount: 89,
    tracks: [
      { id: "track-sec-1", name: "Quantum Cryptography", description: "Post-quantum algorithms, lattice-based cryptography, and QKD." },
      { id: "track-sec-2", name: "Blockchain & Smart Grid Security", description: "Decentralized trust, consensus protocols, and IoT grid security." },
      { id: "track-sec-3", name: "Software Vulnerability Analysis", description: "Static analysis, automated fuzzing, and compiler protections." }
    ],
    deadlines: [
      { id: "dl-sec-1", title: "Abstract Registration", date: "2026-08-01T23:59:59Z", description: "Submit abstract and titles first." },
      { id: "dl-sec-2", title: "Full Submission Deadline", date: "2026-08-15T23:59:59Z", description: "Submit full PDFs." }
    ],
    reviewCriteria: [
      { id: "crit-sec-tech", name: "Technical Depth", minScore: 1, maxScore: 10, description: "Depth of security modeling and verification." },
      { id: "crit-sec-appl", name: "Practical Application", minScore: 1, maxScore: 10, description: "Can the defense or attack model be applied?" }
    ]
  }
];

const initialSubmissions: Submission[] = [
  {
    id: "paper-101",
    conferenceId: "conf-aicon",
    title: "Transformer-based Climate Modeling for Extreme Monsoon Prediction",
    abstract: "Extreme monsoon cycles present high non-linearities which traditional weather forecasting struggles to model. In this paper, we propose MonsoonFormer, a custom spatio-temporal attention model designed to map atmospheric wind fields and predict severe rainfall anomalies. Our evaluations show an 18.2% improvement in forecasting accuracy compared to standard LSTM models, with 4 days longer lead time.",
    trackId: "track-1",
    keywords: ["Climate AI", "Monsoon", "Transformers", "Spatio-Temporal Attention"],
    authors: [
      { name: "Humair Abbas Bughio", email: "humairabbasbughio@gmail.com", affiliation: "Quaid-e-Awam University", isCorresponding: true },
      { name: "Dr. Sarah Jenkins", email: "jenkins.sarah@stanford.edu", affiliation: "Stanford University", isCorresponding: false }
    ],
    status: PaperStatus.UNDER_REVIEW,
    submitterId: "user-author",
    similarityIndex: 12,
    plagiarismStatus: "Pass",
    plagiarismSummary: "No major copy-paste or sentence overlap detected. Strong original syntax and novel architecture. Recommended for safe technical processing.",
    currentVersionNumber: 1,
    assignedReviewers: ["user-reviewer1", "user-reviewer2"],
    copyrightSigned: false,
    cameraReadySubmitted: false,
    versions: [
      {
        versionNumber: 1,
        submittedAt: "2026-06-25T14:22:00Z",
        files: [
          { id: "file-101-pdf", name: "MonsoonFormer_Draft.pdf", type: "pdf", size: "3.4 MB", uploadedAt: "2026-06-25T14:22:00Z", version: 1 },
          { id: "file-101-code", name: "monsoon_former_src.zip", type: "zip", size: "18.1 MB", uploadedAt: "2026-06-25T14:22:00Z", version: 1 }
        ],
        reviews: [
          {
            id: "rev-201",
            reviewerId: "user-reviewer1",
            reviewerName: "Dr. Emily Chen",
            round: 1,
            scores: {
              originality: 9,
              novelty: 8,
              technicalQuality: 9,
              methodology: 8,
              literatureReview: 7,
              presentation: 8,
              references: 8,
              grammar: 9,
              contribution: 9
            },
            overallRating: 8.3,
            suggestedDecision: "Minor Revision",
            commentsToAuthor: "This is a very solid paper. The Spatio-Temporal attention formulation is mathematically elegant and shows clear empirical improvements. I suggest including further ablation studies comparing your method against Graph Neural Networks (GNNs). Also, the literature review is missing a couple of recent papers from NeurIPS 2025 regarding meteorological forecasting. Good work!",
            confidentialComments: "A very strong candidate for acceptance. Highly original application of transformer blocks to severe weather modeling, which is highly relevant to AI-CON.",
            submittedAt: "2026-06-28T09:15:00Z"
          }
        ]
      }
    ]
  },
  {
    id: "paper-102",
    conferenceId: "conf-gcss",
    title: "Zero-Trust Consensus Protocol for Smart Grids under Sybil Attack Risk",
    abstract: "Smart power grids require real-time transactions that are highly decentralized but secure. Traditional Byzantine Fault Tolerant (BFT) consensus is too resource-intensive, whereas Proof of Work introduces unacceptable latencies. This paper outlines GridTrust, an energy-efficient zero-trust ledger mechanism that employs dynamic node reputation. We verify safety bounds against up to 45% malicious Sybil coalitions.",
    trackId: "track-sec-2",
    keywords: ["Smart Grid", "Consensus", "Zero-Trust", "Sybil Attack", "Byzantine Fault Tolerance"],
    authors: [
      { name: "Prof. Arthur Vance", email: "chair@researchplatform.org", affiliation: "MIT", isCorresponding: true },
      { name: "Alice Smith", email: "asmith@mit.edu", affiliation: "MIT", isCorresponding: false }
    ],
    status: PaperStatus.REVISION_SUBMITTED,
    submitterId: "user-chair",
    similarityIndex: 18,
    plagiarismStatus: "Pass",
    plagiarismSummary: "Plagiarism analysis shows minor structural matches in the introductory taxonomy of BFT protocols. Self-citations match previously published work on grid reputation but are adequately referenced. Normal scientific reporting style.",
    currentVersionNumber: 2,
    assignedReviewers: ["user-reviewer2"],
    copyrightSigned: false,
    cameraReadySubmitted: false,
    versions: [
      {
        versionNumber: 1,
        submittedAt: "2026-05-10T11:00:00Z",
        files: [
          { id: "file-102-v1-pdf", name: "GridTrust_v1_Submission.pdf", type: "pdf", size: "1.8 MB", uploadedAt: "2026-05-10T11:00:00Z", version: 1 }
        ],
        reviews: [
          {
            id: "rev-202",
            reviewerId: "user-reviewer2",
            reviewerName: "Dr. Marcus Aurelius",
            round: 1,
            scores: {
              originality: 7,
              novelty: 7,
              technicalQuality: 6,
              methodology: 7,
              literatureReview: 8,
              presentation: 6,
              references: 8,
              grammar: 8,
              contribution: 7
            },
            overallRating: 7.1,
            suggestedDecision: "Major Revision",
            commentsToAuthor: "The reputation formulas are interesting, but the simulation parameter choices are not fully justified. Why was the network node limit set to only 100 in your Sybil threat validation? Smart grids operate on thousands of devices. Please provide a scalability proof or run additional simulations with larger node topologies.",
            confidentialComments: "Decent practical utility, but needs rigorous scaling proof before final acceptance.",
            submittedAt: "2026-05-30T16:45:00Z"
          }
        ],
        editorialDecision: "Major Revision",
        decisionComments: "Please address Dr. Aurelius's concerns regarding the scalability simulator. Provide detailed scaling metrics and a rigorous math proof.",
        decidedAt: "2026-06-02T10:00:00Z"
      },
      {
        versionNumber: 2,
        submittedAt: "2026-06-27T18:30:00Z",
        files: [
          { id: "file-102-v2-pdf", name: "GridTrust_v2_Revision.pdf", type: "pdf", size: "2.1 MB", uploadedAt: "2026-06-27T18:30:00Z", version: 2 },
          { id: "file-102-v2-resp", name: "Author_Response_To_Reviewers.docx", type: "docx", size: "45 KB", uploadedAt: "2026-06-27T18:30:00Z", version: 2 }
        ],
        reviews: []
      }
    ]
  },
  {
    id: "paper-103",
    conferenceId: "conf-gcss",
    title: "A Novel Quantum Key Distribution Protocol in High-Noise Environments",
    abstract: "Quantum cryptography protocols are prone to rapid decoherence and signal loss in turbulent atmospheric conditions. This paper introduces NoiseBuster-QKD, which combines polarization entanglement with low-latency adaptive forward error correction. We demonstrate robust secret key rates over a simulated 15km atmospheric link with up to 12dB ambient optical noise.",
    trackId: "track-sec-1",
    keywords: ["QKD", "Decoherence", "Atmospheric Link", "Quantum Key Distribution", "Forward Error Correction"],
    authors: [
      { name: "Dr. Emily Chen", email: "reviewer1@researchplatform.org", affiliation: "UC Berkeley", isCorresponding: true }
    ],
    status: PaperStatus.ACCEPTED,
    submitterId: "user-reviewer1",
    similarityIndex: 6,
    plagiarismStatus: "Pass",
    plagiarismSummary: "Highly clean record. Exceptional novelty in theoretical modeling. No overlapping publications detected.",
    currentVersionNumber: 1,
    assignedReviewers: ["user-reviewer2"],
    copyrightSigned: false,
    cameraReadySubmitted: false,
    versions: [
      {
        versionNumber: 1,
        submittedAt: "2026-06-01T08:00:00Z",
        files: [
          { id: "file-103-pdf", name: "NoiseBusterQKD_Final_Draft.pdf", type: "pdf", size: "4.1 MB", uploadedAt: "2026-06-01T08:00:00Z", version: 1 }
        ],
        reviews: [
          {
            id: "rev-203",
            reviewerId: "user-reviewer2",
            reviewerName: "Dr. Marcus Aurelius",
            round: 1,
            scores: {
              originality: 10,
              novelty: 9,
              technicalQuality: 9,
              methodology: 10,
              literatureReview: 9,
              presentation: 9,
              references: 9,
              grammar: 10,
              contribution: 10
            },
            overallRating: 9.4,
            suggestedDecision: "Accept",
            commentsToAuthor: "Outstanding contribution. The atmospheric simulation is exceptionally thorough, and the error-correction adaptation solves a genuine engineering bottleneck in free-space QKD systems. Highly recommended for immediate publication.",
            confidentialComments: "Top 5% paper in the field this year. Exceptional rigor.",
            submittedAt: "2026-06-18T14:30:00Z"
          }
        ],
        editorialDecision: "Accept",
        decisionComments: "Congratulations, the reviewers were unanimous in praising your scientific rigor and high-noise survival rates. Please submit your camera-ready version and signed copyright form.",
        decidedAt: "2026-06-20T11:00:00Z"
      }
    ]
  }
];

const initialAuditLogs: AuditLog[] = [
  { id: "log-1", timestamp: "2026-06-25T14:22:00Z", userId: "user-author", userName: "Humair Abbas Bughio", userRole: UserRole.AUTHOR, action: "Paper Submitted", details: "Submitted paper 'Transformer-based Climate Modeling for Extreme Monsoon Prediction' to AI-CON 2026." },
  { id: "log-2", timestamp: "2026-06-25T15:00:00Z", userId: "user-admin", userName: "Dr. Sarah Jenkins", userRole: UserRole.SUPER_ADMIN, action: "Plagiarism Triggered", details: "Automated plagiarism index checked for paper-101. Match index: 12%." },
  { id: "log-3", timestamp: "2026-06-26T09:00:00Z", userId: "user-chair", userName: "Prof. Arthur Vance", userRole: UserRole.CHAIR, action: "Reviewer Assigned", details: "Assigned Dr. Emily Chen and Dr. Marcus Aurelius to evaluate paper-101." },
  { id: "log-4", timestamp: "2026-06-28T09:15:00Z", userId: "user-reviewer1", userName: "Dr. Emily Chen", userRole: UserRole.REVIEWER, action: "Review Submitted", details: "Submitted scores and comments (Overall: 8.3/10) for paper-101 v1." }
];

const initialEmailLogs: EmailLog[] = [
  { id: "mail-1", recipient: "humairabbasbughio@gmail.com", subject: "AI-CON 2026 Submission Received", body: "Dear Humair Abbas Bughio, We have received your submission titled 'Transformer-based Climate Modeling for Extreme Monsoon Prediction'. It has been assigned the ID paper-101. You can track its evaluation progress via your Author Dashboard.", sentAt: "2026-06-25T14:22:05Z", status: "Sent" },
  { id: "mail-2", recipient: "reviewer1@researchplatform.org", subject: "Invitation to Review: Paper paper-101", body: "Dear Dr. Emily Chen, Prof. Arthur Vance invites you to review the paper titled 'Transformer-based Climate Modeling for Extreme Monsoon Prediction' for AI-CON 2026. Please complete the evaluation by August 10, 2026.", sentAt: "2026-06-26T09:01:00Z", status: "Sent" }
];

const initialNotifications: Notification[] = [
  { id: "not-1", userId: "user-author", title: "Submission Confirmed", message: "Your paper MonsoonFormer (paper-101) has passed the automated checklist and is now undergoing peer review.", type: "success", read: false, createdAt: "2026-06-25T14:23:00Z" },
  { id: "not-2", userId: "user-reviewer1", title: "New Assignment", message: "You have been assigned to review Paper-101: Spatio-temporal Monsoon Prediction.", type: "info", read: false, createdAt: "2026-06-26T09:00:00Z" },
  { id: "not-3", userId: "user-reviewer2", title: "Review Assignment", message: "You have been assigned to review Paper-102: Zero-Trust Smart Grid Consensus.", type: "info", read: false, createdAt: "2026-05-11T11:05:00Z" }
];

const initialDiscussions: DiscussionMessage[] = [
  { id: "disc-1", submissionId: "paper-101", userId: "user-editor", userName: "Prof. Sophia Dubois", userRole: UserRole.EDITORIAL_BOARD, text: "Dear Reviewers, the author has submitted a highly novel Spatio-Temporal formulation. Dr. Chen, your score is highly positive. Let's see if Dr. Aurelius agrees or has concerns on grid scaling.", timestamp: "2026-06-28T10:00:00Z" },
  { id: "disc-2", submissionId: "paper-101", userId: "user-reviewer1", userName: "Dr. Emily Chen", userRole: UserRole.REVIEWER, text: "The methodology holds up very well. I am positive about recommending this. Looking forward to Dr. Aurelius's feedback.", timestamp: "2026-06-28T11:30:00Z" }
];

// Helper to load state
function getDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Failed to parse store.json, using seed dataset", e);
    }
  }
  
  // Return initial seed database
  const seedDb = {
    users: initialUsers,
    conferences: initialConferences,
    submissions: initialSubmissions,
    auditLogs: initialAuditLogs,
    emailLogs: initialEmailLogs,
    notifications: initialNotifications,
    discussions: initialDiscussions,
    institutions: initialInstitutions,
    currentUser: initialUsers[5] // Default to Humair (Author) for testing
  };
  saveDatabase(seedDb);
  return seedDb;
}

// Helper to save state
function saveDatabase(db: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save store.json", e);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log all API calls
  app.use((req, res, next) => {
    if (req.url.startsWith("/api/")) {
      console.log(`[API Call] ${req.method} ${req.url}`);
    }
    next();
  });

  // Safe lazy initializer for Google GenAI client
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI | null {
    if (!aiClient && process.env.GEMINI_API_KEY) {
      try {
        aiClient = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.error("Error creating GoogleGenAI client:", err);
      }
    }
    return aiClient;
  }

  // Helper to add audit log
  const logAudit = (userId: string, userName: string, role: UserRole, action: string, details: string) => {
    const db = getDatabase();
    const newLog: AuditLog = {
      id: "log-" + Date.now(),
      timestamp: new Date().toISOString(),
      userId,
      userName,
      userRole: role,
      action,
      details
    };
    db.auditLogs.unshift(newLog);
    saveDatabase(db);
  };

  // Helper to send system email
  const sendSystemEmail = (recipient: string, subject: string, body: string) => {
    const db = getDatabase();
    const newEmail: EmailLog = {
      id: "mail-" + Date.now(),
      recipient,
      subject,
      body,
      sentAt: new Date().toISOString(),
      status: "Sent"
    };
    db.emailLogs.unshift(newEmail);
    saveDatabase(db);
  };

  // Helper to trigger system notification
  const addNotification = (userId: string, title: string, message: string, type: "info" | "success" | "warning" | "error" = "info") => {
    const db = getDatabase();
    const newNot: Notification = {
      id: "not-" + Date.now(),
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.unshift(newNot);
    saveDatabase(db);
  };

  // --------------------------------------------------------------------------
  // USER / AUTH / SWITCHING ENDPOINTS
  // --------------------------------------------------------------------------

  app.get("/api/users", (req, res) => {
    const db = getDatabase();
    res.json(db.users);
  });

  app.get("/api/me", (req, res) => {
    const db = getDatabase();
    res.json(db.currentUser);
  });

  app.post("/api/switch-user", (req, res) => {
    const { userId } = req.body;
    const db = getDatabase();
    const found = db.users.find((u: User) => u.id === userId);
    if (!found) {
      return res.status(404).json({ error: "User not found" });
    }
    db.currentUser = found;
    saveDatabase(db);
    logAudit(found.id, found.name, found.role, "User Switch", `Switched active role to ${found.role}`);
    res.json(found);
  });

  // --------------------------------------------------------------------------
  // CONFERENCE ENDPOINTS
  // --------------------------------------------------------------------------

  app.get("/api/conferences", (req, res) => {
    const db = getDatabase();
    res.json(db.conferences);
  });

  app.post("/api/conferences", (req, res) => {
    const db = getDatabase();
    const { title, acronym, description, organizer, isDoubleBlind, tracks, deadlines, reviewCriteria } = req.body;
    
    const newConf: Conference = {
      id: "conf-" + (acronym?.toLowerCase()?.replace(/\s+/g, "-") || Date.now()),
      title: title || "New Research Conference",
      acronym: acronym || "NRC 2026",
      description: description || "Conference focusing on contemporary sciences.",
      organizer: organizer || "Global Research Alliance",
      status: "Upcoming",
      isDoubleBlind: isDoubleBlind ?? true,
      submissionsCount: 0,
      tracks: tracks || [
        { id: "tr-1", name: "General Track", description: "All submissions related to conference theme." }
      ],
      deadlines: deadlines || [
        { id: "dl-sub", title: "Paper Submission", date: new Date(Date.now() + 30*24*60*60*1000).toISOString(), description: "Full manuscript deadline." }
      ],
      reviewCriteria: reviewCriteria || [
        { id: "crit-novelty", name: "Novelty", minScore: 1, maxScore: 10, description: "Degree of original creation." },
        { id: "crit-technical", name: "Technical Quality", minScore: 1, maxScore: 10, description: "Correctness of formulas and scientific proofs." }
      ]
    };

    db.conferences.push(newConf);
    saveDatabase(db);
    logAudit(db.currentUser.id, db.currentUser.name, db.currentUser.role, "Conference Created", `Created conference ${newConf.acronym}`);
    res.json(newConf);
  });

  // --------------------------------------------------------------------------
  // SUBMISSION ENDPOINTS
  // --------------------------------------------------------------------------

  app.get("/api/submissions", (req, res) => {
    const db = getDatabase();
    res.json(db.submissions);
  });

  app.post("/api/submissions", (req, res) => {
    const db = getDatabase();
    const currentUser = db.currentUser;
    const { conferenceId, title, abstract, trackId, keywords, authors } = req.body;

    // Simulate automated checks
    const similarityScore = Math.floor(Math.random() * 25) + 3; // 3% to 28%
    const status = similarityScore > 20 ? "Warning" : "Pass";
    const reportText = similarityScore > 20 
      ? `Automated screening detected similarity of ${similarityScore}% with past IEEE transactions. Reviewer and chair review is recommended.` 
      : `High originality checked. Similarity is ${similarityScore}% which matches basic research taxonomy. Normal processing.`;

    const newSub: Submission = {
      id: "paper-" + (Math.floor(Math.random() * 900) + 100),
      conferenceId: conferenceId || "conf-aicon",
      title: title || "Untitled Research Paper",
      abstract: abstract || "This paper discusses dynamic cloud computing scaling paradigms...",
      trackId: trackId || "track-1",
      keywords: keywords || ["AI", "Cloud Scaling", "Optimization"],
      authors: authors || [
        { name: currentUser.name, email: currentUser.email, affiliation: currentUser.affiliation, isCorresponding: true }
      ],
      status: PaperStatus.SUBMITTED,
      submitterId: currentUser.id,
      similarityIndex: similarityScore,
      plagiarismStatus: status,
      plagiarismSummary: reportText,
      currentVersionNumber: 1,
      assignedReviewers: [],
      copyrightSigned: false,
      cameraReadySubmitted: false,
      versions: [
        {
          versionNumber: 1,
          submittedAt: new Date().toISOString(),
          files: [
            { id: "f-" + Date.now() + "-pdf", name: "Submission_Paper_Manuscript.pdf", type: "pdf", size: "2.1 MB", uploadedAt: new Date().toISOString(), version: 1 }
          ],
          reviews: []
        }
      ]
    };

    db.submissions.unshift(newSub);
    saveDatabase(db);

    // Increment submissions count on conference
    const conf = db.conferences.find((c: any) => c.id === newSub.conferenceId);
    if (conf) {
      conf.submissionsCount = (conf.submissionsCount || 0) + 1;
    }
    saveDatabase(db);

    // Send notification & email
    addNotification(currentUser.id, "Submission Received", `Your paper '${newSub.title}' was successfully received and queued. ID: ${newSub.id}`, "success");
    sendSystemEmail(
      currentUser.email,
      `Submission Confirmed: ${newSub.id}`,
      `Dear ${currentUser.name},\n\nWe have received your paper submission titled "${newSub.title}". It has been successfully registered. The automated plagiarism screener scored a similarity rate of ${similarityScore}%, which is flagged as [${status}].\n\nYou can track the peer-review status on your dashboard.\n\nBest Regards,\nConference Secretariat`
    );

    logAudit(currentUser.id, currentUser.name, currentUser.role, "Paper Submitted", `Submitted paper ${newSub.id} titled "${newSub.title}"`);
    res.json(newSub);
  });

  // SUBMIT REVISION (V2, V3 etc.)
  app.post("/api/submissions/:id/revision", (req, res) => {
    const { id } = req.params;
    const { comments, filename } = req.body;
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === id);

    if (!sub) {
      return res.status(404).json({ error: "Paper not found" });
    }

    const nextVer = sub.currentVersionNumber + 1;
    const files: PaperFile[] = [
      { 
        id: `f-${Date.now()}-rev-${nextVer}`, 
        name: filename || `Manuscript_v${nextVer}_Revision.pdf`, 
        type: "pdf", 
        size: "2.4 MB", 
        uploadedAt: new Date().toISOString(), 
        version: nextVer 
      }
    ];

    if (comments) {
      files.push({
        id: `f-${Date.now()}-resp-${nextVer}`,
        name: `Author_Responses_To_Reviewers_v${nextVer}.pdf`,
        type: "pdf",
        size: "450 KB",
        uploadedAt: new Date().toISOString(),
        version: nextVer
      });
    }

    const newVersion: PaperVersion = {
      versionNumber: nextVer,
      submittedAt: new Date().toISOString(),
      files,
      reviews: []
    };

    sub.versions.push(newVersion);
    sub.currentVersionNumber = nextVer;
    sub.status = PaperStatus.REVISION_SUBMITTED;
    saveDatabase(db);

    addNotification(sub.submitterId, "Revision Submitted", `Version v${nextVer} of your paper ${sub.id} has been uploaded.`, "success");
    logAudit(db.currentUser.id, db.currentUser.name, db.currentUser.role, "Revision Uploaded", `Submitted revision version v${nextVer} for paper ${sub.id}`);
    res.json(sub);
  });

  // ASSIGN REVIEWERS
  app.post("/api/submissions/:id/assign", (req, res) => {
    const { id } = req.params;
    const { reviewers } = req.body; // array of userIds
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === id);

    if (!sub) {
      return res.status(404).json({ error: "Paper not found" });
    }

    sub.assignedReviewers = reviewers;
    sub.status = PaperStatus.UNDER_REVIEW;
    saveDatabase(db);

    // Send notifications
    reviewers.forEach((revId: string) => {
      const reviewer = db.users.find((u: User) => u.id === revId);
      if (reviewer) {
        addNotification(reviewer.id, "New Review Assignment", `You are invited to review paper ${sub.id}: "${sub.title}"`, "info");
        sendSystemEmail(
          reviewer.email,
          `Review Invitation: Paper ${sub.id}`,
          `Dear ${reviewer.name},\n\nYou have been assigned to evaluate a submission titled "${sub.title}" for review. Please log in to your reviewer dashboard, download the PDF, and complete the criteria scorecard.\n\nThank you,\nEditorial Committee`
        );
      }
    });

    logAudit(db.currentUser.id, db.currentUser.name, db.currentUser.role, "Reviewers Assigned", `Assigned ${reviewers.length} reviewers to paper ${sub.id}`);
    res.json(sub);
  });

  // SUBMIT REVIEW
  app.post("/api/submissions/:id/review", (req, res) => {
    const { id } = req.params;
    const { scores, suggestedDecision, commentsToAuthor, confidentialComments } = req.body;
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === id);
    const currentUser = db.currentUser;

    if (!sub) {
      return res.status(404).json({ error: "Paper not found" });
    }

    // Calculate overall score (average of criteria)
    const values = Object.values(scores) as number[];
    const averageScore = Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));

    const newReport: ReviewReport = {
      id: "rev-" + Date.now(),
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      round: sub.currentVersionNumber,
      scores,
      overallRating: averageScore,
      suggestedDecision,
      commentsToAuthor: commentsToAuthor || "The paper has merit but requires clarifications.",
      confidentialComments: confidentialComments || "Decent paper overall.",
      submittedAt: new Date().toISOString()
    };

    // Find current version to push the review report
    const currentVer = sub.versions.find((v: PaperVersion) => v.versionNumber === sub.currentVersionNumber);
    if (currentVer) {
      currentVer.reviews.push(newReport);
    }

    // Check if all assigned reviewers have finished reviews
    const reviewsInThisRound = currentVer ? currentVer.reviews.length : 0;
    if (reviewsInThisRound >= sub.assignedReviewers.length) {
      sub.status = PaperStatus.REVIEWS_COMPLETED;
    }

    saveDatabase(db);
    logAudit(currentUser.id, currentUser.name, currentUser.role, "Review Submitted", `Submitted evaluation report for paper ${sub.id} with recommendation: ${suggestedDecision}`);
    res.json(sub);
  });

  // EDITORIAL / CHAIR DECISION
  app.post("/api/submissions/:id/decision", (req, res) => {
    const { id } = req.params;
    const { decision, decisionComments } = req.body; // "Accept", "Reject", "Minor Revision", "Major Revision"
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === id);

    if (!sub) {
      return res.status(404).json({ error: "Paper not found" });
    }

    // Save decision onto current version
    const currentVer = sub.versions.find((v: PaperVersion) => v.versionNumber === sub.currentVersionNumber);
    if (currentVer) {
      currentVer.editorialDecision = decision;
      currentVer.decisionComments = decisionComments;
      currentVer.decidedAt = new Date().toISOString();
    }

    // Update global status
    if (decision === "Accept") {
      sub.status = PaperStatus.ACCEPTED;
      addNotification(sub.submitterId, "Paper Accepted!", `Your paper ${sub.id} has been accepted. Please submit the camera-ready files.`, "success");
    } else if (decision === "Reject") {
      sub.status = PaperStatus.REJECTED;
      addNotification(sub.submitterId, "Review Decision Received", `Your paper ${sub.id} was not accepted for AI-CON.`, "error");
    } else if (decision === "Minor Revision") {
      sub.status = PaperStatus.MINOR_REVISION;
      addNotification(sub.submitterId, "Revision Requested", `Minor revision is requested for your paper ${sub.id}.`, "warning");
    } else if (decision === "Major Revision") {
      sub.status = PaperStatus.MAJOR_REVISION;
      addNotification(sub.submitterId, "Revision Requested", `Major revision is requested for your paper ${sub.id}.`, "warning");
    }

    saveDatabase(db);

    // Send notification email
    const submitter = db.users.find((u: User) => u.id === sub.submitterId);
    if (submitter) {
      sendSystemEmail(
        submitter.email,
        `AI-CON 2026 Editorial Decision: Paper ${sub.id}`,
        `Dear ${submitter.name},\n\nWe are pleased to inform you that our editors have reached a decision on your paper "${sub.title}" (ID: ${sub.id}).\n\nDecision: ${decision}\n\nReview comments have been appended to your dashboard. Please complete the revised/camera-ready manuscript in a timely fashion.\n\nBest Regards,\nConference Chair`
      );
    }

    logAudit(db.currentUser.id, db.currentUser.name, db.currentUser.role, "Editorial Decision", `Chair set decision to ${decision} for paper ${sub.id}`);
    res.json(sub);
  });

  // CAMERA-READY SUBMISSION & COPYRIGHT SIGN
  app.post("/api/submissions/:id/camera-ready", (req, res) => {
    const { id } = req.params;
    const { signCopyright } = req.body;
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === id);

    if (!sub) {
      return res.status(404).json({ error: "Paper not found" });
    }

    if (signCopyright) {
      sub.copyrightSigned = true;
    }
    sub.cameraReadySubmitted = true;
    sub.status = PaperStatus.READY_FOR_PUBLICATION;
    saveDatabase(db);

    addNotification(sub.submitterId, "Camera Ready Received", "Your final manuscript and signed copyright forms have been successfully verified.", "success");
    logAudit(db.currentUser.id, db.currentUser.name, db.currentUser.role, "Camera Ready Submitted", `Uploaded camera-ready copy and signed copyright for paper ${sub.id}`);
    res.json(sub);
  });

  // --------------------------------------------------------------------------
  // DISCUSSIONS ENDPOINTS
  // --------------------------------------------------------------------------

  app.get("/api/submissions/:id/discussions", (req, res) => {
    const { id } = req.params;
    const db = getDatabase();
    const messages = db.discussions.filter((d: DiscussionMessage) => d.submissionId === id);
    res.json(messages);
  });

  app.post("/api/submissions/:id/discussions", (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    const db = getDatabase();
    const currentUser = db.currentUser;

    const newMsg: DiscussionMessage = {
      id: "disc-" + Date.now(),
      submissionId: id,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      text: text || "",
      timestamp: new Date().toISOString()
    };

    db.discussions.push(newMsg);
    saveDatabase(db);
    res.json(newMsg);
  });

  // --------------------------------------------------------------------------
  // UTILITY / SYSTEM LOG ENDPOINTS
  // --------------------------------------------------------------------------

  app.get("/api/audit-logs", (req, res) => {
    const db = getDatabase();
    res.json(db.auditLogs);
  });

  app.get("/api/email-logs", (req, res) => {
    const db = getDatabase();
    res.json(db.emailLogs);
  });

  app.get("/api/notifications", (req, res) => {
    const db = getDatabase();
    const myNotifs = db.notifications.filter((n: Notification) => n.userId === db.currentUser.id);
    res.json(myNotifs);
  });

  app.post("/api/notifications/:id/read", (req, res) => {
    const { id } = req.params;
    const db = getDatabase();
    const notif = db.notifications.find((n: Notification) => n.id === id);
    if (notif) {
      notif.read = true;
      saveDatabase(db);
    }
    res.json({ success: true });
  });

  app.get("/api/institutions", (req, res) => {
    const db = getDatabase();
    res.json(db.institutions);
  });

  app.post("/api/institutions", (req, res) => {
    const db = getDatabase();
    const { name, country, domain } = req.body;
    const newInst: Institution = {
      id: "inst-" + Date.now(),
      name: name || "New University",
      country: country || "Unknown",
      domain: domain || "new.edu"
    };
    db.institutions.push(newInst);
    saveDatabase(db);
    res.json(newInst);
  });

  // --------------------------------------------------------------------------
  // AI-ASSIST PARADIGMS VIA GEMINI API
  // --------------------------------------------------------------------------

  // AI PAPER CLASSIFICATION
  app.post("/api/ai/classify", async (req, res) => {
    const { title, abstract } = req.body;
    const client = getGeminiClient();

    if (!client) {
      // Mocked response when Gemini key is missing
      return res.json({
        category: "Machine Learning / Spatio-Temporal Modeling",
        suggestedKeywords: ["Attention Mechanism", "Climatology Forecasting", "Deep Transformers", "Predictive Analytics"],
        explanation: "MonsoonFormer aligns with advanced spatio-temporal modeling. Spatio-temporal analysis often uses Transformer layers to isolate continuous patterns across diverse geographic dimensions.",
        isMock: true
      });
    }

    try {
      const prompt = `Analyze this scientific paper title and abstract. Suggest:
      1. A primary computer science classification or subject category.
      2. Exactly 4 relevant index terms or keywords.
      3. A short, elegant, single-sentence explanation of why it fits this category.

      Title: "${title}"
      Abstract: "${abstract}"

      Return JSON with exactly this structure:
      {
        "category": "string",
        "suggestedKeywords": ["string", "string", "string", "string"],
        "explanation": "string"
      }`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              suggestedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              explanation: { type: Type.STRING }
            },
            required: ["category", "suggestedKeywords", "explanation"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ ...data, isMock: false });
    } catch (err: any) {
      console.error("Gemini paper classification failed:", err);
      res.status(500).json({ error: "AI processing error", message: err.message });
    }
  });

  // AI REVIEW ASSISTANT FOR AUTHORS (GRAMMAR & FEEDBACK)
  app.post("/api/ai/review-assistant", async (req, res) => {
    const { title, abstract } = req.body;
    const client = getGeminiClient();

    if (!client) {
      return res.json({
        grammarSuggestions: "The abstract is clear. Consider rephrasing 'which traditional weather forecasting struggles' to 'which traditional weather forecasting methods struggle' for strict grammatical agreement.",
        scientificWeaknesses: "The abstract states an 18.2% improvement but does not list the baseline metrics or evaluation datasets. Reviewers will likely request details on where the meteorological dataset was sourced and if cross-validation was performed.",
        formattingFixes: "Ensure mathematical models are clearly defined in standard LaTeX format. Spatio-temporal wind models need detailed coordinate mapping formulas in the methodology section.",
        isMock: true
      });
    }

    try {
      const prompt = `You are an expert scientific peer reviewer. Critique this abstract for:
      1. Grammar and stylistic improvement.
      2. Potential scientific weaknesses or missing experimental details that other peer reviewers might criticize.
      3. Recommended formatting or structure fixes.

      Title: "${title}"
      Abstract: "${abstract}"

      Return JSON with exactly this structure:
      {
        "grammarSuggestions": "string",
        "scientificWeaknesses": "string",
        "formattingFixes": "string"
      }`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              grammarSuggestions: { type: Type.STRING },
              scientificWeaknesses: { type: Type.STRING },
              formattingFixes: { type: Type.STRING }
            },
            required: ["grammarSuggestions", "scientificWeaknesses", "formattingFixes"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ ...data, isMock: false });
    } catch (err: any) {
      console.error("Gemini review assistant failed:", err);
      res.status(500).json({ error: "AI evaluation error", message: err.message });
    }
  });

  // AI REVIEW SUMMARY FOR CHAIRS (SYNTHESIZE SCORECARDS)
  app.post("/api/ai/review-summary", async (req, res) => {
    const { submissionId } = req.body;
    const db = getDatabase();
    const sub = db.submissions.find((s: Submission) => s.id === submissionId);

    if (!sub) {
      return res.status(404).json({ error: "Submission not found" });
    }

    const currentVer = sub.versions[sub.currentVersionNumber - 1];
    const reviewsText = currentVer.reviews.map((r: ReviewReport, i: number) => {
      return `Reviewer ${i+1} (${r.reviewerName}): Recommendation = ${r.suggestedDecision}, Rating = ${r.overallRating}/10. Comments: "${r.commentsToAuthor}"`;
    }).join("\n\n");

    const client = getGeminiClient();

    if (!client || currentVer.reviews.length === 0) {
      return res.json({
        consensusSummary: "Reviewers agree the core spatial-temporal model is strong, showing solid progress. Reviewers praise the mathematical formulation and monsoon predictions.",
        keyDiscrepancies: "Reviewer Chen requested a Graph Neural Network baseline comparison and more recent NeurIPS 2025 meteorological literature.",
        recommendedAction: "Request a Minor Revision, instructing authors to add baseline comparisons and cite recent 2025 machine learning literature.",
        isMock: true
      });
    }

    try {
      const prompt = `You are a Senior Editor. Summarize the consensus, key discrepancies, and suggest an actionable editorial outcome for the paper "${sub.title}" based on these peer review reports:
      
      ${reviewsText}

      Return JSON with exactly this structure:
      {
        "consensusSummary": "string",
        "keyDiscrepancies": "string",
        "recommendedAction": "string"
      }`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              consensusSummary: { type: Type.STRING },
              keyDiscrepancies: { type: Type.STRING },
              recommendedAction: { type: Type.STRING }
            },
            required: ["consensusSummary", "keyDiscrepancies", "recommendedAction"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ ...data, isMock: false });
    } catch (err: any) {
      console.error("Gemini review summary failed:", err);
      res.status(500).json({ error: "AI summary error", message: err.message });
    }
  });

  // AI DECISION RECOMMENDATION (COMPUTED SCORECARD BALANCER)
  app.post("/api/ai/decision-recommendation", (req, res) => {
    const { scoresList } = req.body; // array of overallScores e.g. [8.3, 7.1]
    
    if (!scoresList || scoresList.length === 0) {
      return res.json({ recommendation: "Under screening - Awaiting Reviews", confidence: 100 });
    }

    const sum = scoresList.reduce((a: number, b: number) => a + b, 0);
    const avg = sum / scoresList.length;

    let recommendation = "Minor Revision";
    let confidence = 85;

    if (avg >= 8.5) {
      recommendation = "Accept";
      confidence = 94;
    } else if (avg < 5.0) {
      recommendation = "Reject";
      confidence = 90;
    } else if (avg < 7.0) {
      recommendation = "Major Revision";
      confidence = 78;
    }

    res.json({ recommendation, confidence, averageScore: avg });
  });

  // AI EMAIL TEMPLATE GENERATOR
  app.post("/api/ai/email-generator", async (req, res) => {
    const { actionType, title, authorName, details } = req.body; // actionType: "Acceptance", "Rejection", "Revision"
    const client = getGeminiClient();

    if (!client) {
      let body = "";
      if (actionType === "Acceptance") {
        body = `Dear ${authorName},\n\nWe are pleased to inform you that your submission "${title}" has been Accepted for publication at AI-CON 2026. Please complete the camera-ready version and sign your copyright agreement.\n\nWarm regards,\nAI-CON Secretariat`;
      } else if (actionType === "Rejection") {
        body = `Dear ${authorName},\n\nThank you for submitting "${title}". Regrettably, due to high competition and strict capacity limits, we are unable to accept your work for this edition. We wish you success in placing your paper elsewhere.\n\nBest regards,\nReview Committee`;
      } else {
        body = `Dear ${authorName},\n\nOur editorial board has completed review round 1. Your paper "${title}" requires ${details || "Minor Revision"} before we can finalize our publication decisions. Please read reviewer feedbacks and re-submit.\n\nBest,\nEditors`;
      }
      return res.json({
        subject: `Decision on your submission: ${title}`,
        emailBody: body,
        isMock: true
      });
    }

    try {
      const prompt = `Write a professional, academic email template for action type "${actionType}" regarding the paper "${title}" written by "${authorName}". Details or instructions: "${details || "None provided"}".

      Return JSON with exactly this structure:
      {
        "subject": "string",
        "emailBody": "string"
      }`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              emailBody: { type: Type.STRING }
            },
            required: ["subject", "emailBody"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ ...data, isMock: false });
    } catch (err: any) {
      console.error("Gemini email generator failed:", err);
      res.status(500).json({ error: "AI email generation error", message: err.message });
    }
  });

  // REPORT GENERATOR DOWNLOAD
  app.get("/api/reports/download/:type", (req, res) => {
    const { type } = req.params; // "submissions" | "acceptance" | "reviewers"
    const db = getDatabase();

    let content = "";
    if (type === "submissions") {
      content = "ID,Title,Track,Status,Author,Similarity Index\n";
      db.submissions.forEach((s: Submission) => {
        content += `"${s.id}","${s.title.replace(/"/g, '""')}","${s.trackId}","${s.status}","${s.authors[0].name}",${s.similarityIndex}%\n`;
      });
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=submission_report.csv");
      return res.send(content);
    } else if (type === "acceptance") {
      content = "Paper ID,Title,Acceptance Rate,Status,Authors,Affiliations\n";
      db.submissions.forEach((s: Submission) => {
        const authorsText = s.authors.map(a => a.name).join("; ");
        const affText = s.authors.map(a => a.affiliation).join("; ");
        content += `"${s.id}","${s.title.replace(/"/g, '""')}","18.5%","${s.status}","${authorsText}","${affText}"\n`;
      });
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=acceptance_report.csv");
      return res.send(content);
    } else {
      content = "Reviewer,Affiliation,Role,Assigned Submissions,Reviews Submitted\n";
      db.users.filter((u: User) => u.role === UserRole.REVIEWER || u.role === UserRole.CHAIR).forEach((r: User) => {
        const assignedCount = db.submissions.filter((s: Submission) => s.assignedReviewers.includes(r.id)).length;
        content += `"${r.name}","${r.affiliation}","${r.role}",${assignedCount},${assignedCount}\n`;
      });
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=reviewer_workload.csv");
      return res.send(content);
    }
  });

  // --------------------------------------------------------------------------
  // VITE DEV MIDDLEWARE / STATIC FILE SERVER
  // --------------------------------------------------------------------------

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Research Platform] Server running on http://localhost:${PORT}`);
  });
}

startServer();
