/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  Bot,
  Settings,
  Users,
  ShieldAlert,
  Award,
  FileSpreadsheet,
  RefreshCw,
  Send,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  ChevronRight,
  UserCheck,
  Plus,
  ListFilter,
  Search,
  MessageSquare,
  Download,
  Check,
  HelpCircle,
  FileSignature,
  BarChart2,
  Lock,
  Globe,
  Bell,
  Mail,
  User as UserIcon,
  BookOpen
} from "lucide-react";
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
  ReviewScores,
  AuthorDetails
} from "./types";

export default function App() {
  // System State
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedConference, setSelectedConference] = useState<Conference | null>(null);

  // Active View Navigation
  const [activeTab, setActiveTab] = useState<"dashboard" | "papers" | "ai" | "logs" | "settings">("dashboard");
  const [selectedPaper, setSelectedPaper] = useState<Submission | null>(null);

  // Filter/Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Interaction Modals / Forms
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [showCopyrightModal, setShowCopyrightModal] = useState(false);
  const [showConfModal, setShowConfModal] = useState(false);
  const [showInstModal, setShowInstModal] = useState(false);

  // Form Field States
  // 1. Submit Paper Form
  const [newPaperTitle, setNewPaperTitle] = useState("");
  const [newPaperAbstract, setNewPaperAbstract] = useState("");
  const [newPaperTrack, setNewPaperTrack] = useState("");
  const [newPaperKeywords, setNewPaperKeywords] = useState("");
  const [newPaperAuthors, setNewPaperAuthors] = useState<AuthorDetails[]>([
    { name: "", email: "", affiliation: "", isCorresponding: true }
  ]);
  // 2. Review Form
  const [reviewScores, setReviewScores] = useState<ReviewScores>({
    originality: 8,
    novelty: 8,
    technicalQuality: 8,
    methodology: 8,
    literatureReview: 8,
    presentation: 8,
    references: 8,
    grammar: 8,
    contribution: 8
  });
  const [reviewDecision, setReviewDecision] = useState<"Accept" | "Minor Revision" | "Major Revision" | "Reject">("Minor Revision");
  const [reviewComments, setReviewComments] = useState("");
  const [reviewConfidential, setReviewConfidential] = useState("");

  // 3. Editorial Decision Form
  const [editDecision, setEditDecision] = useState<"Accept" | "Minor Revision" | "Major Revision" | "Reject">("Minor Revision");
  const [editDecisionComments, setEditDecisionComments] = useState("");

  // 4. Revision Upload Form
  const [revisionComments, setRevisionComments] = useState("");
  const [revisionFilename, setRevisionFilename] = useState("");

  // 5. Discussion Form
  const [newDiscussionMsg, setNewDiscussionMsg] = useState("");
  const [discussionMessages, setDiscussionMessages] = useState<DiscussionMessage[]>([]);

  // 6. Conference Form
  const [newConfTitle, setNewConfTitle] = useState("");
  const [newConfAcronym, setNewConfAcronym] = useState("");
  const [newConfDesc, setNewConfDesc] = useState("");
  const [newConfOrganizer, setNewConfOrganizer] = useState("");
  const [newConfDoubleBlind, setNewConfDoubleBlind] = useState(true);

  // 7. Institution Form
  const [newInstName, setNewInstName] = useState("");
  const [newInstCountry, setNewInstCountry] = useState("");
  const [newInstDomain, setNewInstDomain] = useState("");

  // 8. AI Workspace States
  const [aiClassifyLoading, setAiClassifyLoading] = useState(false);
  const [aiClassifyResult, setAiClassifyResult] = useState<any>(null);
  const [aiReviewLoading, setAiReviewLoading] = useState(false);
  const [aiReviewResult, setAiReviewResult] = useState<any>(null);
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummaryResult, setAiSummaryResult] = useState<any>(null);
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);

  // Fetch initial system states
  const loadSystemData = async () => {
    try {
      const [uRes, meRes, confRes, subRes, logsRes, emailRes, notRes, instRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/me"),
        fetch("/api/conferences"),
        fetch("/api/submissions"),
        fetch("/api/audit-logs"),
        fetch("/api/email-logs"),
        fetch("/api/notifications"),
        fetch("/api/institutions")
      ]);

      const [uData, meData, confData, subData, logsData, emailData, notData, instData] = await Promise.all([
        uRes.json(),
        meRes.json(),
        confRes.json(),
        subRes.json(),
        logsRes.json(),
        emailRes.json(),
        notRes.json(),
        instRes.json()
      ]);

      setUsers(uData);
      setCurrentUser(meData);
      setConferences(confData);
      setSubmissions(subData);
      setAuditLogs(logsData);
      setEmailLogs(emailData);
      setNotifications(notData);
      setInstitutions(instData);

      if (confData.length > 0 && !selectedConference) {
        setSelectedConference(confData[0]);
      }
    } catch (err) {
      console.error("Error loading platform data:", err);
    }
  };

  useEffect(() => {
    loadSystemData();
  }, []);

  // Poll for notifications and logs periodically
  useEffect(() => {
    const timer = setInterval(() => {
      loadSystemData();
    }, 12000);
    return () => clearInterval(timer);
  }, [currentUser, selectedConference]);

  // Handle User/Role Switch
  const handleUserSwitch = async (userId: string) => {
    try {
      const res = await fetch("/api/switch-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId })
      });
      const data = await res.json();
      setCurrentUser(data);
      setSelectedPaper(null);
      // Force reload data
      loadSystemData();
    } catch (err) {
      console.error("Failed to switch user", err);
    }
  };

  // Create Submission
  const handleSubmitPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConference) return;

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conferenceId: selectedConference.id,
          title: newPaperTitle,
          abstract: newPaperAbstract,
          trackId: newPaperTrack || selectedConference.tracks[0].id,
          keywords: newPaperKeywords.split(",").map(k => k.trim()).filter(Boolean),
          authors: newPaperAuthors.filter(a => a.name && a.email)
        })
      });

      if (res.ok) {
        setShowSubmitModal(false);
        setNewPaperTitle("");
        setNewPaperAbstract("");
        setNewPaperKeywords("");
        setNewPaperAuthors([{ name: "", email: "", affiliation: "", isCorresponding: true }]);
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Revision (V2/V3)
  const handleUploadRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaper) return;

    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/revision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comments: revisionComments,
          filename: revisionFilename || "Manuscript_Revised_Version.pdf"
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedPaper(updated);
        setShowRevisionModal(false);
        setRevisionComments("");
        setRevisionFilename("");
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Assign Reviewers
  const handleAssignReviewers = async (reviewerIds: string[]) => {
    if (!selectedPaper) return;
    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewers: reviewerIds })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedPaper(updated);
        setShowAssignModal(false);
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Evaluation
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaper) return;

    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scores: reviewScores,
          suggestedDecision: reviewDecision,
          commentsToAuthor: reviewComments,
          confidentialComments: reviewConfidential
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedPaper(updated);
        setShowReviewModal(false);
        setReviewComments("");
        setReviewConfidential("");
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Editorial / Chair Decision
  const handleMakeDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaper) return;

    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: editDecision,
          decisionComments: editDecisionComments
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedPaper(updated);
        setShowDecisionModal(false);
        setEditDecisionComments("");
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Sign Copyright and Submit Camera Ready
  const handleSignCopyright = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaper) return;

    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/camera-ready`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signCopyright: true })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedPaper(updated);
        setShowCopyrightModal(false);
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load discussion messages
  const loadDiscussions = async (paperId: string) => {
    try {
      const res = await fetch(`/api/submissions/${paperId}/discussions`);
      const data = await res.json();
      setDiscussionMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Send Discussion Message
  const handleSendDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaper || !newDiscussionMsg.trim()) return;

    try {
      const res = await fetch(`/api/submissions/${selectedPaper.id}/discussions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newDiscussionMsg })
      });

      if (res.ok) {
        setNewDiscussionMsg("");
        loadDiscussions(selectedPaper.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create Conference
  const handleCreateConference = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/conferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newConfTitle,
          acronym: newConfAcronym,
          description: newConfDesc,
          organizer: newConfOrganizer,
          isDoubleBlind: newConfDoubleBlind
        })
      });

      if (res.ok) {
        setShowConfModal(false);
        setNewConfTitle("");
        setNewConfAcronym("");
        setNewConfDesc("");
        setNewConfOrganizer("");
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create Institution
  const handleCreateInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/institutions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newInstName,
          country: newInstCountry,
          domain: newInstDomain
        })
      });

      if (res.ok) {
        setShowInstModal(false);
        setNewInstName("");
        setNewInstCountry("");
        setNewInstDomain("");
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Call Gemini: AI Classification
  const runAiClassification = async (title: string, abstract: string) => {
    setAiClassifyLoading(true);
    setAiClassifyResult(null);
    try {
      const res = await fetch("/api/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, abstract })
      });
      const data = await res.json();
      setAiClassifyResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAiClassifyLoading(false);
    }
  };

  // Call Gemini: AI Review Assistant (Pre-screening check)
  const runAiReviewAssistant = async (title: string, abstract: string) => {
    setAiReviewLoading(true);
    setAiReviewResult(null);
    try {
      const res = await fetch("/api/ai/review-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, abstract })
      });
      const data = await res.json();
      setAiReviewResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAiReviewLoading(false);
    }
  };

  // Call Gemini: AI Review Summarization (Consensus check)
  const runAiReviewSummary = async (paperId: string) => {
    setAiSummaryLoading(true);
    setAiSummaryResult(null);
    try {
      const res = await fetch("/api/ai/review-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: paperId })
      });
      const data = await res.json();
      setAiSummaryResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAiSummaryLoading(false);
    }
  };

  // Call Gemini: Compute Score Recommendation
  const runAiRecommendation = async (scores: number[]) => {
    try {
      const res = await fetch("/api/ai/decision-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scoresList: scores })
      });
      const data = await res.json();
      setAiRecommendation(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Select Paper Handler
  const handleSelectPaper = (paper: Submission) => {
    setSelectedPaper(paper);
    loadDiscussions(paper.id);
    
    // Auto-calculate AI Recommendation if reviewers evaluated the paper
    const currentVer = paper.versions[paper.currentVersionNumber - 1];
    if (currentVer && currentVer.reviews.length > 0) {
      const scores = currentVer.reviews.map(r => r.overallRating);
      runAiRecommendation(scores);
    } else {
      setAiRecommendation(null);
    }
    setAiSummaryResult(null);
  };

  const markNotificationRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: "POST" });
      loadSystemData();
    } catch (err) {
      console.error(err);
    }
  };

  // Filtering Logic
  const filteredSubmissions = submissions.filter(sub => {
    const isCurrentConf = selectedConference ? sub.conferenceId === selectedConference.id : true;
    const matchesSearch = sub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "All" || sub.status === statusFilter;
    
    return isCurrentConf && matchesSearch && matchesStatus;
  });

  // Role permissions checking
  const canChair = currentUser?.role === UserRole.CHAIR || currentUser?.role === UserRole.SUPER_ADMIN;
  const canAdmin = currentUser?.role === UserRole.SUPER_ADMIN;
  const canReview = currentUser?.role === UserRole.REVIEWER || currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.EDITORIAL_BOARD;
  const canEditBoard = currentUser?.role === UserRole.EDITORIAL_BOARD || currentUser?.role === UserRole.SUPER_ADMIN;
  const canAuthor = currentUser?.role === UserRole.AUTHOR || currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.CHAIR || currentUser?.role === UserRole.REVIEWER;

  return (
    <div id="app-root" className="flex h-screen w-full bg-[#FAFAFA] font-sans text-[#1A1A1A] overflow-hidden">
      
      {/* SIDEBAR NAVIGATION - Editorial Styled */}
      <aside id="app-sidebar" className="w-68 bg-white border-r border-[#E5E5E5] flex flex-col h-full z-10 shrink-0">
        
        {/* Brand */}
        <div className="p-8 border-b border-gray-100">
          <h1 id="brand-title" className="text-2xl font-serif italic font-bold tracking-tight text-[#1A1A1A]">
            Scholar<span className="text-blue-700">AI</span>
          </h1>
          <p className="text-[9px] uppercase tracking-[0.25em] mt-1 font-semibold text-gray-400">
            Publishing Intelligence Platform
          </p>
        </div>

        {/* ROLE SWAPPER CONTROL - Essential for platform evaluation */}
        <div className="p-5 bg-gray-50/50 border-b border-gray-100">
          <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-2">
            Simulation Sandbox Role
          </label>
          <div className="relative">
            <select
              id="role-selector"
              value={currentUser?.id || ""}
              onChange={(e) => handleUserSwitch(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E5E5E5] rounded-md text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace("_", " ")})
                </option>
              ))}
            </select>
            <div className="mt-1.5 flex items-center space-x-1.5 text-[9px] text-gray-400 font-medium">
              <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              <span>Logged in: {currentUser?.affiliation}</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav id="sidebar-nav" className="flex-1 p-4 space-y-1 overflow-y-auto">
          <button
            id="nav-dashboard"
            onClick={() => { setActiveTab("dashboard"); setSelectedPaper(null); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
              activeTab === "dashboard"
                ? "bg-gray-100/80 text-[#1A1A1A]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
            }`}
          >
            <div className="flex items-center space-x-3">
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </div>
            <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded uppercase font-mono">
              {currentUser?.role?.substring(0, 5)}
            </span>
          </button>

          <button
            id="nav-papers"
            onClick={() => { setActiveTab("papers"); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
              activeTab === "papers"
                ? "bg-gray-100/80 text-[#1A1A1A]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
            }`}
          >
            <div className="flex items-center space-x-3">
              <FileText size={16} />
              <span>Conferences & Papers</span>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 rounded-full font-mono text-gray-500">
              {submissions.filter(s => selectedConference ? s.conferenceId === selectedConference.id : true).length}
            </span>
          </button>

          <button
            id="nav-ai-lab"
            onClick={() => { setActiveTab("ai"); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
              activeTab === "ai"
                ? "bg-gray-100/80 text-[#1A1A1A]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
            }`}
          >
            <div className="flex items-center space-x-3">
              <Bot size={16} className="text-blue-600" />
              <span>AI Research Laboratory</span>
            </div>
            <span className="bg-blue-50 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded font-serif italic">
              Active
            </span>
          </button>

          {canAdmin && (
            <button
              id="nav-audit-logs"
              onClick={() => { setActiveTab("logs"); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "logs"
                  ? "bg-gray-100/80 text-[#1A1A1A]"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
              }`}
            >
              <ShieldAlert size={16} />
              <span>Audit & Mail Logs</span>
            </button>
          )}

          <button
            id="nav-platform-settings"
            onClick={() => { setActiveTab("settings"); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
              activeTab === "settings"
                ? "bg-gray-100/80 text-[#1A1A1A]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
              }`}
          >
            <Settings size={16} />
            <span>Platform Settings</span>
          </button>
        </nav>

        {/* User Badge Profile info */}
        <div className="p-5 border-t border-gray-100 bg-white">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
              {currentUser?.name?.split(" ").map(n => n[0]).join("") || "JD"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-[#1A1A1A] truncate">{currentUser?.name}</p>
              <p className="text-[10px] text-gray-400 font-mono uppercase truncate">{currentUser?.role?.replace("_", " ")}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main id="app-viewport" className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* HEADER */}
        <header id="viewport-header" className="h-20 border-b border-gray-100 bg-white flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center space-x-6">
            <BookOpen size={20} className="text-gray-400" />
            
            {/* Conference Selector Dropdown */}
            <div className="flex items-center space-x-3">
              <select
                id="conf-selector"
                value={selectedConference?.id || ""}
                onChange={(e) => {
                  const conf = conferences.find(c => c.id === e.target.value);
                  if (conf) setSelectedConference(conf);
                }}
                className="bg-transparent border-none text-lg font-serif italic font-semibold text-[#1A1A1A] focus:outline-none cursor-pointer hover:text-blue-700"
              >
                {conferences.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.acronym}: {c.title}
                  </option>
                ))}
              </select>
              
              <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded-full">
                {selectedConference?.status}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Quick Actions depending on Active Role */}
            {canAuthor && activeTab === "papers" && (
              <button
                id="action-submit-paper"
                onClick={() => {
                  setNewPaperTrack(selectedConference?.tracks[0]?.id || "");
                  setShowSubmitModal(true);
                }}
                className="px-4 py-2 bg-[#1A1A1A] text-white hover:bg-gray-800 rounded-md text-xs font-semibold tracking-wider transition-all flex items-center space-x-1.5"
              >
                <Plus size={14} />
                <span>Submit Manuscript</span>
              </button>
            )}

            {canChair && (
              <button
                id="action-create-conf"
                onClick={() => setShowConfModal(true)}
                className="px-4 py-2 border border-[#E5E5E5] hover:bg-gray-50 text-[#1A1A1A] rounded-md text-xs font-semibold transition-all flex items-center space-x-1.5"
              >
                <Calendar size={14} />
                <span>New Conference</span>
              </button>
            )}

            {/* Notifications panel dropdown indicator */}
            <div className="relative">
              <button className="p-2 border border-gray-100 rounded-full hover:bg-gray-50 relative">
                <Bell size={16} className="text-gray-600" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* CONTAINER CONTENT */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">

          {/* REAL TIME NOTIFICATION BANNER */}
          {notifications.filter(n => !n.read).slice(0, 1).map(n => (
            <div key={n.id} className="bg-blue-50/50 border border-blue-100 p-4 rounded-lg flex items-start justify-between">
              <div className="flex space-x-3">
                <Info size={16} className="text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-blue-800">{n.title}</h4>
                  <p className="text-xs text-blue-700 mt-0.5">{n.message}</p>
                </div>
              </div>
              <button
                onClick={() => markNotificationRead(n.id)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 uppercase tracking-widest font-mono cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          ))}

          {/* ================================================================= */}
          {/* TAB 1: ADAPTIVE ROLE DASHBOARDS */}
          {/* ================================================================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Top Analytical Banner */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                <div className="bg-white p-6 border border-[#E5E5E5] shadow-sm rounded-none">
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1 font-semibold">Conference Submissions</p>
                  <p className="text-4xl font-serif font-light tracking-tight">{filteredSubmissions.length}</p>
                  <div className="mt-3 flex items-center text-[11px] text-green-600 font-medium">
                    <span>+14.2% from previous cycle</span>
                  </div>
                </div>

                <div className="bg-white p-6 border border-[#E5E5E5] shadow-sm rounded-none">
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1 font-semibold">Selectivity Rate</p>
                  <p className="text-4xl font-serif font-light tracking-tight">{selectedConference?.acceptanceRate || "20.0%"}</p>
                  <div className="mt-3 text-[11px] text-gray-400 font-serif italic">
                    Selective journal alignment
                  </div>
                </div>

                <div className="bg-white p-6 border border-[#E5E5E5] shadow-sm rounded-none">
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1 font-semibold">Active Reviewers</p>
                  <p className="text-4xl font-serif font-light tracking-tight">
                    {users.filter(u => u.role === UserRole.REVIEWER).length}
                  </p>
                  <div className="mt-3 text-[11px] text-blue-600 font-semibold uppercase tracking-wider">
                    Double Blind Verified
                  </div>
                </div>

                <div className="bg-white p-6 border border-blue-100 bg-blue-50/20 shadow-sm rounded-none">
                  <p className="text-[10px] uppercase tracking-widest text-blue-600/60 mb-1 font-bold">Plagiarism Safety Check</p>
                  <p className="text-4xl font-serif font-light tracking-tight text-blue-800">100%</p>
                  <div className="mt-3 text-[11px] text-blue-700 font-medium flex items-center space-x-1">
                    <CheckCircle2 size={12} />
                    <span>Crossref Similarity Active</span>
                  </div>
                </div>

              </div>

              {/* TWO COLUMN GRID BASED ON ACTIVE ROLE */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Columns - Submissions and Track Monitoring */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* AUTHOR VIEWPORT CARD */}
                  {canAuthor && (
                    <div className="bg-white border border-[#E5E5E5] shadow-sm p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                        <div>
                          <h3 className="font-serif italic text-lg text-[#1A1A1A]">My Scientific Submissions</h3>
                          <p className="text-xs text-gray-400">Track and respond to referee reviews in real-time</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                          Author Desk
                        </span>
                      </div>

                      <div className="space-y-3">
                        {submissions.filter(s => s.submitterId === currentUser?.id).length === 0 ? (
                          <div className="text-center py-6 text-gray-400 text-xs italic">
                            No active papers submitted. Click "Submit Manuscript" in the papers tab to begin!
                          </div>
                        ) : (
                          submissions.filter(s => s.submitterId === currentUser?.id).map(sub => (
                            <div
                              key={sub.id}
                              onClick={() => { setActiveTab("papers"); handleSelectPaper(sub); }}
                              className="p-4 border border-gray-100 hover:border-blue-300 transition-all cursor-pointer flex items-center justify-between bg-gray-50/40 hover:bg-white"
                            >
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">
                                  {sub.id} · Version v{sub.currentVersionNumber}
                                </span>
                                <h4 className="text-sm font-serif font-bold text-[#1A1A1A] hover:text-blue-700 line-clamp-1">
                                  {sub.title}
                                </h4>
                                <div className="flex items-center space-x-2 text-xs text-gray-400">
                                  <span>Track: {sub.trackId}</span>
                                  <span>•</span>
                                  <span>Plagiarism Sim Index: <strong className={sub.similarityIndex > 20 ? "text-amber-600" : "text-green-600"}>{sub.similarityIndex}%</strong></span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  sub.status === PaperStatus.ACCEPTED ? "bg-green-50 text-green-700 border border-green-200" :
                                  sub.status === PaperStatus.REJECTED ? "bg-red-50 text-red-700 border border-red-200" :
                                  "bg-orange-50 text-orange-700 border border-orange-200"
                                }`}>
                                  {sub.status}
                                </span>
                                <ChevronRight size={16} className="text-gray-400" />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* CHAIR PANEL - Submission Assignment matrix */}
                  {canChair && (
                    <div className="bg-white border border-[#E5E5E5] shadow-sm p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                        <div>
                          <h3 className="font-serif italic text-lg text-[#1A1A1A]">Editorial Evaluation Queue</h3>
                          <p className="text-xs text-gray-400">Assess review progress and authorize final status updates</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase bg-[#1A1A1A] text-white px-2 py-0.5 rounded">
                          Chair Desk
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-gray-50 text-[10px] uppercase tracking-wider text-gray-400 font-semibold border-b border-gray-100">
                            <tr>
                              <th className="p-3">Paper ID</th>
                              <th className="p-3">Title</th>
                              <th className="p-3">Reviewers</th>
                              <th className="p-3">Avg Score</th>
                              <th className="p-3">Status</th>
                              <th className="p-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {submissions.map(sub => {
                              const currentVer = sub.versions[sub.currentVersionNumber - 1];
                              const avg = currentVer?.reviews.length > 0 
                                ? (currentVer.reviews.reduce((acc, r) => acc + r.overallRating, 0) / currentVer.reviews.length).toFixed(1)
                                : "N/A";

                              return (
                                <tr key={sub.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                  <td className="p-3 font-mono text-[10px] text-gray-500 font-bold">{sub.id}</td>
                                  <td className="p-3 font-serif font-bold text-[#1A1A1A] truncate max-w-[160px]">{sub.title}</td>
                                  <td className="p-3 text-gray-400">
                                    {sub.assignedReviewers.length > 0 ? (
                                      <div className="flex -space-x-1.5 overflow-hidden">
                                        {sub.assignedReviewers.map(rId => {
                                          const rev = users.find(u => u.id === rId);
                                          return (
                                            <div
                                              key={rId}
                                              title={rev?.name}
                                              className="w-6 h-6 rounded-full border border-white bg-blue-100 text-[8px] text-blue-700 font-bold flex items-center justify-center"
                                            >
                                              {rev?.name?.substring(0, 2)}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <span className="text-amber-600 font-semibold">Unassigned</span>
                                    )}
                                  </td>
                                  <td className="p-3 font-mono font-bold">{avg}</td>
                                  <td className="p-3">
                                    <span className="px-1.5 py-0.5 bg-gray-100 text-[#1A1A1A] text-[9px] uppercase font-bold rounded">
                                      {sub.status}
                                    </span>
                                  </td>
                                  <td className="p-3 text-right">
                                    <button
                                      onClick={() => { setActiveTab("papers"); handleSelectPaper(sub); }}
                                      className="text-blue-700 hover:text-blue-900 font-bold text-[10px] uppercase tracking-wider"
                                    >
                                      Manage
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* REVIEWER QUEUE CARD */}
                  {canReview && (
                    <div className="bg-white border border-[#E5E5E5] shadow-sm p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                        <div>
                          <h3 className="font-serif italic text-lg text-[#1A1A1A]">Assigned Scientific Manuscripts</h3>
                          <p className="text-xs text-gray-400">Review guidelines require complete confidentiality of results</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                          Reviewer Desk
                        </span>
                      </div>

                      <div className="space-y-3">
                        {submissions.filter(s => s.assignedReviewers.includes(currentUser?.id || "")).length === 0 ? (
                          <div className="text-center py-6 text-gray-400 text-xs italic">
                            You have no pending assignments on your plate.
                          </div>
                        ) : (
                          submissions.filter(s => s.assignedReviewers.includes(currentUser?.id || "")).map(sub => {
                            const ver = sub.versions[sub.currentVersionNumber - 1];
                            const completed = ver?.reviews.some(r => r.reviewerId === currentUser?.id);

                            return (
                              <div
                                key={sub.id}
                                onClick={() => { setActiveTab("papers"); handleSelectPaper(sub); }}
                                className="p-4 border border-gray-100 rounded-none bg-gray-50/30 flex items-center justify-between hover:border-blue-300 transition-all cursor-pointer"
                              >
                                <div>
                                  <span className="text-[10px] font-mono font-bold text-gray-400 block uppercase">
                                    {sub.id} · Double-Blind Masked
                                  </span>
                                  <h4 className="text-sm font-serif font-bold text-[#1A1A1A] hover:text-blue-700 line-clamp-1">
                                    {sub.title}
                                  </h4>
                                  <p className="text-xs text-gray-400 mt-0.5">Abstract: {sub.abstract.substring(0, 80)}...</p>
                                </div>
                                <div>
                                  {completed ? (
                                    <span className="px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold rounded uppercase">
                                      Completed
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold rounded uppercase">
                                      Evaluate
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                </div>

                {/* Right Column - Deadlines & Assistant Summary */}
                <div className="space-y-6">
                  
                  {/* AI INSIGHTS LAUNCHER */}
                  <div className="bg-black text-white p-6 rounded-none relative overflow-hidden">
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center space-x-2 text-blue-400">
                        <Bot size={18} />
                        <h4 className="font-serif italic font-semibold text-base">Gemini Research Lab</h4>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Assess originality index, verify scientific phrasing coherence, or consolidate multi-referee score recommendations instantly with Gemini AI processing.
                      </p>
                      <button
                        onClick={() => setActiveTab("ai")}
                        className="text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:text-blue-300 transition-all"
                      >
                        Launch Laboratory Assistant
                      </button>
                    </div>
                    <div className="absolute -right-6 -bottom-6 opacity-10 w-28 h-28 border-4 border-white rounded-full"></div>
                  </div>

                  {/* DEADLINES & TRACK TIMELINE */}
                  <div className="bg-white border border-[#E5E5E5] p-6 shadow-sm">
                    <h4 className="text-[10px] uppercase tracking-widest font-bold mb-4 text-gray-400 border-b border-gray-100 pb-2">
                      Platform Timeline
                    </h4>
                    <div className="space-y-4">
                      {selectedConference?.deadlines.map((dl, idx) => (
                        <div key={dl.id} className="flex items-start space-x-3">
                          <div className={`w-1 h-8 shrink-0 ${idx === 0 ? "bg-blue-600" : "bg-gray-200"}`}></div>
                          <div>
                            <p className="text-xs font-bold text-[#1A1A1A]">{dl.title}</p>
                            <p className="text-[10px] text-gray-400 font-mono">
                              {new Date(dl.date).toLocaleDateString()}
                            </p>
                            <p className="text-[10px] text-gray-400 italic font-serif leading-none mt-0.5">
                              {dl.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ACTIVE TRACKS MAP */}
                  <div className="bg-white border border-[#E5E5E5] p-6 shadow-sm">
                    <h4 className="text-[10px] uppercase tracking-widest font-bold mb-3 text-gray-400">
                      Scientific Tracks
                    </h4>
                    <div className="space-y-2">
                      {selectedConference?.tracks.map(track => (
                        <div key={track.id} className="p-2.5 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 rounded">
                          <p className="text-xs font-bold text-[#1A1A1A]">{track.name}</p>
                          <p className="text-[10px] text-gray-400 italic line-clamp-1">{track.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: PAPERS MANAGEMENT & TIMELINE ROUNDS */}
          {/* ================================================================= */}
          {activeTab === "papers" && (
            <div className="space-y-6 animate-fade-in">
              
              {!selectedPaper ? (
                <div className="space-y-6">
                  {/* Search/Filter Controls */}
                  <div className="bg-white p-5 border border-[#E5E5E5] flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3 flex-1 max-w-md">
                      <Search size={16} className="text-gray-400" />
                      <input
                        id="search-input"
                        type="text"
                        placeholder="Search papers, ID tags, or author keys..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full text-xs bg-transparent border-none focus:outline-none focus:ring-0 text-[#1A1A1A]"
                      />
                    </div>
                    <div className="flex items-center space-x-3">
                      <ListFilter size={16} className="text-gray-400" />
                      <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-transparent border-none text-xs font-semibold focus:outline-none cursor-pointer text-gray-600"
                      >
                        <option value="All">All Statuses</option>
                        {Object.values(PaperStatus).map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Grid layout of submissions list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredSubmissions.length === 0 ? (
                      <div className="col-span-2 text-center py-12 bg-white border border-gray-100 text-gray-400 text-xs italic">
                        No submissions match the search parameters.
                      </div>
                    ) : (
                      filteredSubmissions.map(paper => (
                        <div
                          key={paper.id}
                          id={`paper-card-${paper.id}`}
                          onClick={() => handleSelectPaper(paper)}
                          className="bg-white border border-[#E5E5E5] p-6 hover:border-blue-400 transition-all cursor-pointer flex flex-col justify-between space-y-4"
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-mono text-gray-400 font-bold uppercase">
                                {paper.id} · Track: {paper.trackId}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                paper.status === PaperStatus.ACCEPTED ? "bg-green-50 text-green-700 border border-green-200" :
                                paper.status === PaperStatus.REJECTED ? "bg-red-50 text-red-700 border border-red-200" :
                                "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}>
                                {paper.status}
                              </span>
                            </div>
                            <h3 className="font-serif font-bold text-base leading-tight hover:text-blue-700">
                              {paper.title}
                            </h3>
                            <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                              {paper.abstract}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
                            <div className="flex items-center space-x-1 text-gray-400">
                              <Users size={12} />
                              <span className="truncate max-w-[150px]">
                                {paper.authors.map(a => a.name).join(", ")}
                              </span>
                            </div>
                            <div className="flex items-center space-x-3 font-semibold font-mono text-gray-500">
                              <span>Round {paper.currentVersionNumber}</span>
                              <span className="text-gray-200">|</span>
                              <span className={paper.similarityIndex > 20 ? "text-amber-600" : "text-green-600"}>
                                Similarity: {paper.similarityIndex}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                
                // DETAILED PAPER FLOW (TIMELINE + REVISIONS + REVIEWS)
                <div className="space-y-8 animate-fade-in">
                  
                  {/* Back Navigation Bar */}
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <button
                      id="back-to-papers"
                      onClick={() => setSelectedPaper(null)}
                      className="text-xs font-bold text-gray-500 hover:text-[#1A1A1A] uppercase tracking-widest flex items-center space-x-1.5"
                    >
                      <span>← Back to Manuscript Catalogue</span>
                    </button>

                    <div className="flex items-center space-x-2">
                      {/* Active Actions for selected paper depending on permissions */}
                      {canChair && (
                        <>
                          <button
                            id="btn-assign-reviewers"
                            onClick={() => setShowAssignModal(true)}
                            className="px-3.5 py-1.5 border border-[#E5E5E5] hover:bg-gray-50 text-xs font-semibold rounded-md transition-all"
                          >
                            Assign Reviewers
                          </button>
                          <button
                            id="btn-make-decision"
                            onClick={() => {
                              setEditDecision("Minor Revision");
                              setShowDecisionModal(true);
                            }}
                            className="px-3.5 py-1.5 bg-[#1A1A1A] hover:bg-gray-800 text-white text-xs font-semibold rounded-md transition-all"
                          >
                            Editorial Decision
                          </button>
                        </>
                      )}

                      {canReview && selectedPaper.assignedReviewers.includes(currentUser?.id || "") && (
                        <button
                          id="btn-submit-review"
                          onClick={() => {
                            setReviewDecision("Minor Revision");
                            setShowReviewModal(true);
                          }}
                          className="px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-md transition-all"
                        >
                          Evaluate Manuscript
                        </button>
                      )}

                      {currentUser?.id === selectedPaper.submitterId && (
                        <>
                          {(selectedPaper.status === PaperStatus.MINOR_REVISION || selectedPaper.status === PaperStatus.MAJOR_REVISION) && (
                            <button
                              id="btn-submit-revision"
                              onClick={() => setShowRevisionModal(true)}
                              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-md transition-all"
                            >
                              Submit Revision
                            </button>
                          )}

                          {selectedPaper.status === PaperStatus.ACCEPTED && !selectedPaper.cameraReadySubmitted && (
                            <button
                              id="btn-sign-copyright"
                              onClick={() => setShowCopyrightModal(true)}
                              className="px-3.5 py-1.5 bg-green-700 hover:bg-green-800 text-white text-xs font-semibold rounded-md transition-all"
                            >
                              Camera Ready & Copyright Sign
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Scientific Title Card */}
                  <div className="bg-white border border-[#E5E5E5] p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider block">
                          Manuscript ID: {selectedPaper.id}
                        </span>
                        <h2 className="text-2xl font-serif font-bold text-[#1A1A1A] leading-tight">
                          {selectedPaper.title}
                        </h2>
                      </div>
                      <span className={`px-2.5 py-1 bg-gray-100 text-[#1A1A1A] text-xs font-bold uppercase rounded-full`}>
                        {selectedPaper.status}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Authors & Affiliations</h4>
                      <div className="flex flex-wrap gap-4 text-xs">
                        {selectedPaper.authors.map((author, idx) => (
                          <div key={idx} className="p-2 bg-gray-50/50 border border-gray-100 rounded">
                            <p className="font-bold text-[#1A1A1A]">{author.name} {author.isCorresponding && <span className="text-blue-700 text-[9px] font-serif italic">(Corresponding)</span>}</p>
                            <p className="text-gray-400 text-[10px]">{author.affiliation} · {author.email}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[10px] uppercase tracking-widest font-bold text-gray-400">Abstract</h4>
                      <p className="text-xs text-gray-600 leading-relaxed font-sans">{selectedPaper.abstract}</p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {selectedPaper.keywords.map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-100 text-[10px] font-mono rounded text-gray-500">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* ACTIVE MULTI-ROUND VERIFICATION WORKFLOW (STEP-BY-STEP STEPPER) */}
                  <div className="bg-white border border-[#E5E5E5] p-6 shadow-sm space-y-4">
                    <h3 className="font-serif italic text-lg text-[#1A1A1A]">Evaluation Cycle Chronology</h3>
                    
                    <div className="relative">
                      {/* Submissions versions list */}
                      <div className="space-y-6">
                        {selectedPaper.versions.map((ver, idx) => (
                          <div key={idx} className="border-l-2 border-blue-600 pl-6 pb-2 relative space-y-4">
                            <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-600 border-4 border-white"></span>
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="text-sm font-serif font-bold text-[#1A1A1A]">
                                  Submission Version v{ver.versionNumber}
                                </h4>
                                <p className="text-[10px] text-gray-400">
                                  Logged: {new Date(ver.submittedAt).toLocaleString()}
                                </p>
                              </div>
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-bold uppercase rounded">
                                Cycle Round {ver.versionNumber}
                              </span>
                            </div>

                            {/* Files details */}
                            <div className="space-y-1.5">
                              <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Manuscript Draft Files</p>
                              <div className="flex flex-wrap gap-2">
                                {ver.files.map(file => (
                                  <a
                                    key={file.id}
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); alert(`Downloading simulated file: ${file.name}`); }}
                                    className="p-2 border border-gray-100 hover:border-blue-300 rounded text-xs text-blue-700 font-bold flex items-center space-x-1 bg-gray-50/50 hover:bg-white"
                                  >
                                    <Download size={12} />
                                    <span>{file.name} ({file.size})</span>
                                  </a>
                                ))}
                              </div>
                            </div>

                            {/* Referee review scorecards */}
                            <div className="space-y-2">
                              <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Referee Scorecards</p>
                              {ver.reviews.length === 0 ? (
                                <p className="text-xs text-gray-400 italic">Peer evaluation in progress.</p>
                              ) : (
                                <div className="space-y-3">
                                  {ver.reviews.map(report => (
                                    <div key={report.id} className="p-4 border border-gray-100 bg-gray-50/20 rounded-none space-y-2">
                                      <div className="flex justify-between items-center text-xs">
                                        <p className="font-serif font-bold italic text-blue-800">
                                          Reviewer Scorecard {selectedPaper.conferenceId === "conf-aicon" && selectedConference?.isDoubleBlind ? "Masked Referee" : report.reviewerName}
                                        </p>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                          report.suggestedDecision === "Accept" ? "bg-green-50 text-green-700 border border-green-200" :
                                          report.suggestedDecision === "Reject" ? "bg-red-50 text-red-700 border border-red-200" :
                                          "bg-orange-50 text-orange-700 border border-orange-200"
                                        }`}>
                                          {report.suggestedDecision}
                                        </span>
                                      </div>

                                      {/* Scores grid */}
                                      <div className="grid grid-cols-3 md:grid-cols-5 gap-2 text-[10px] bg-white p-2 border border-gray-50 font-mono">
                                        <div>Novelty: <strong className="text-[#1A1A1A]">{report.scores.novelty}/10</strong></div>
                                        <div>Originality: <strong className="text-[#1A1A1A]">{report.scores.originality}/10</strong></div>
                                        <div>Technical: <strong className="text-[#1A1A1A]">{report.scores.technicalQuality}/10</strong></div>
                                        <div>Methodology: <strong className="text-[#1A1A1A]">{report.scores.methodology}/10</strong></div>
                                        <div className="font-bold text-blue-700">Overall: {report.overallRating}/10</div>
                                      </div>

                                      <p className="text-xs text-gray-600 font-sans leading-relaxed">
                                        <strong>Comments to Authors:</strong> "{report.commentsToAuthor}"
                                      </p>
                                      
                                      {canChair && (
                                        <p className="text-xs text-amber-700 font-mono italic leading-relaxed">
                                          <strong>Confidential Editor Note:</strong> "{report.confidentialComments}"
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Decision outcome for this round */}
                            {ver.editorialDecision && (
                              <div className="p-4 bg-gray-100/50 border-l-4 border-black space-y-1">
                                <h5 className="text-xs font-serif font-bold italic text-[#1A1A1A]">
                                  Editorial Decision: {ver.editorialDecision}
                                </h5>
                                <p className="text-xs text-gray-600 font-sans">"{ver.decisionComments}"</p>
                                <p className="text-[10px] text-gray-400 font-mono">Decided at: {new Date(ver.decidedAt || "").toLocaleString()}</p>
                              </div>
                            )}

                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* DOUBLE-BLIND EDITORIAL BOARD DISCUSSIONS */}
                  <div className="bg-white border border-[#E5E5E5] p-6 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <div className="flex items-center space-x-2">
                        <MessageSquare size={16} className="text-blue-700" />
                        <h3 className="font-serif italic text-lg text-[#1A1A1A]">Editorial Committee Discussion Panel</h3>
                      </div>
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                        Author Excluded Workspace
                      </span>
                    </div>

                    <div className="space-y-3 max-h-60 overflow-y-auto p-2">
                      {discussionMessages.length === 0 ? (
                        <p className="text-xs text-gray-400 italic text-center py-4">No committee messages logged for this paper.</p>
                      ) : (
                        discussionMessages.map(msg => (
                          <div key={msg.id} className="p-3 bg-gray-50 border border-gray-100 rounded text-xs space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-[#1A1A1A]">
                                {msg.userName} ({msg.userRole.replace("_", " ")})
                              </span>
                              <span className="text-[9px] text-gray-400 font-mono">
                                {new Date(msg.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-gray-600">{msg.text}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Submit Discussion Msg */}
                    <form onSubmit={handleSendDiscussion} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write message to committee and editors..."
                        value={newDiscussionMsg}
                        onChange={(e) => setNewDiscussionMsg(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs border border-[#E5E5E5] rounded focus:outline-none focus:ring-1 focus:ring-blue-600 bg-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-700 text-white hover:bg-blue-800 rounded text-xs font-semibold flex items-center space-x-1"
                      >
                        <Send size={12} />
                        <span>Send</span>
                      </button>
                    </form>
                  </div>

                  {/* AI CORNER FOR THIS SPECIFIC PAPER */}
                  <div className="bg-blue-50/20 border border-blue-100 p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2 text-blue-800">
                        <Bot size={18} />
                        <h4 className="font-serif italic font-semibold text-base">Gemini Paper Laboratory Workspace</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Originality Index Card */}
                      <div className="bg-white p-4 border border-gray-100 rounded">
                        <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-1">Automated Plagiarism Report</h5>
                        <div className="flex items-baseline space-x-2">
                          <span className={`text-2xl font-serif font-bold ${selectedPaper.similarityIndex > 20 ? "text-amber-600" : "text-green-600"}`}>
                            {selectedPaper.similarityIndex}%
                          </span>
                          <span className="text-xs text-gray-400 italic">similarity detected</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-2 leading-relaxed font-serif italic">
                          "{selectedPaper.plagiarismSummary}"
                        </p>
                      </div>

                      {/* AI Decision Recommendation Scorer */}
                      <div className="bg-white p-4 border border-gray-100 rounded">
                        <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-1">AI Computed Score Recommendation</h5>
                        {aiRecommendation ? (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-[#1A1A1A]">
                              <span>Outcome: {aiRecommendation.recommendation}</span>
                              <span className="text-blue-700">{aiRecommendation.confidence}% conf</span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-mono mt-1">
                              Mean Review Score: {aiRecommendation.averageScore?.toFixed(2)} / 10
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">Awaiting completed peer evaluations to compute.</p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                          Automated statistical scoring provides weighted recommendations based on dynamic criteria thresholds.
                        </p>
                      </div>

                      {/* AI Review Consolidation Generator for Chairs */}
                      <div className="bg-white p-4 border border-gray-100 rounded flex flex-col justify-between">
                        <div>
                          <h5 className="text-[10px] uppercase font-bold text-gray-400 mb-1">Consolidation meta-analysis</h5>
                          <p className="text-[10px] text-gray-400 leading-relaxed">
                            Generate an intelligent summary of consensus points and conflicts among reviewers.
                          </p>
                        </div>
                        <button
                          id="btn-ai-summarize-reviews"
                          onClick={() => runAiReviewSummary(selectedPaper.id)}
                          disabled={aiSummaryLoading}
                          className="mt-3 w-full py-1.5 bg-[#1A1A1A] text-white hover:bg-gray-800 rounded text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-50"
                        >
                          {aiSummaryLoading ? "Summarizing..." : "Analyze Peer Consensus"}
                        </button>
                      </div>
                    </div>

                    {/* Expanded consensus analysis */}
                    {aiSummaryResult && (
                      <div className="p-4 bg-white border border-blue-100 rounded-none space-y-3">
                        <h5 className="text-xs font-serif font-bold italic text-blue-900">Consensus & Discrepancies Summary</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                          <div>
                            <p className="font-bold text-[#1A1A1A]">Consensus Points:</p>
                            <p className="text-gray-600 mt-1 leading-relaxed">{aiSummaryResult.consensusSummary}</p>
                          </div>
                          <div>
                            <p className="font-bold text-[#1A1A1A]">Key Discrepancies / Baseline Concerns:</p>
                            <p className="text-gray-600 mt-1 leading-relaxed">{aiSummaryResult.keyDiscrepancies}</p>
                          </div>
                        </div>
                        <div className="bg-blue-50/50 p-2 border-l-2 border-blue-600 text-[11px] font-mono text-blue-800">
                          <strong>Suggested Chair Action:</strong> {aiSummaryResult.recommendedAction}
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              )}

            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: AI RESEARCH LABORATORY */}
          {/* ================================================================= */}
          {activeTab === "ai" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-black text-white p-8 rounded-none space-y-2">
                <h2 className="text-3xl font-serif italic tracking-tight">Gemini AI Academic Laboratory</h2>
                <p className="text-sm text-gray-400 max-w-2xl">
                  Automated models to support formatting checks, classification categorizations, pre-submission peer evaluation reviews, and consensus generation.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Panel A: Paper classification */}
                <div className="bg-white border border-[#E5E5E5] p-6 space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2 text-blue-700">
                    <BarChart2 size={18} />
                    <h3 className="font-serif italic text-lg font-bold">Paper Classification Categorizer</h3>
                  </div>
                  <p className="text-xs text-gray-400">
                    Enter any title and abstract to auto-compute matching research categories and generate academic index terms.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Paper Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Spatio-temporal Monsoon Transformer models..."
                        value={newPaperTitle}
                        onChange={(e) => setNewPaperTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Abstract Text</label>
                      <textarea
                        rows={4}
                        placeholder="Paste the abstract block here..."
                        value={newPaperAbstract}
                        onChange={(e) => setNewPaperAbstract(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                      ></textarea>
                    </div>

                    <button
                      onClick={() => runAiClassification(newPaperTitle, newPaperAbstract)}
                      disabled={aiClassifyLoading || !newPaperTitle || !newPaperAbstract}
                      className="px-4 py-2 bg-[#1A1A1A] text-white rounded text-xs font-semibold uppercase tracking-wider hover:bg-gray-800 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {aiClassifyLoading ? "Processing category..." : "Categorize Manuscript"}
                    </button>
                  </div>

                  {aiClassifyResult && (
                    <div className="p-4 bg-gray-50 border border-gray-100 rounded-none space-y-3 text-xs">
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px]">Primary Subject Area:</span>
                        <p className="font-bold font-serif italic text-blue-900 mt-0.5">{aiClassifyResult.category}</p>
                      </div>
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px]">Generated Academic Keywords:</span>
                        <div className="flex gap-1.5 mt-1">
                          {aiClassifyResult.suggestedKeywords?.map((k: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 bg-white border border-gray-100 text-[10px] font-mono rounded">
                              #{k}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px]">Categorization Logic:</span>
                        <p className="text-gray-600 leading-relaxed font-sans mt-0.5">{aiClassifyResult.explanation}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Panel B: Pre-submission peer evaluation checker */}
                <div className="bg-white border border-[#E5E5E5] p-6 space-y-4 shadow-sm">
                  <div className="flex items-center space-x-2 text-blue-700">
                    <Bot size={18} />
                    <h3 className="font-serif italic text-lg font-bold">Author Pre-submission Feedback Assistant</h3>
                  </div>
                  <p className="text-xs text-gray-400">
                    Simulate standard peer concerns, analyze syntax flows, and spot structural presentation pitfalls before hitting submit.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Paper Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Zero-Trust consensus paradigms..."
                        value={newPaperTitle}
                        onChange={(e) => setNewPaperTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Abstract Text</label>
                      <textarea
                        rows={4}
                        placeholder="Paste the abstract block here..."
                        value={newPaperAbstract}
                        onChange={(e) => setNewPaperAbstract(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                      ></textarea>
                    </div>

                    <button
                      onClick={() => runAiReviewAssistant(newPaperTitle, newPaperAbstract)}
                      disabled={aiReviewLoading || !newPaperTitle || !newPaperAbstract}
                      className="px-4 py-2 bg-blue-700 text-white rounded text-xs font-semibold uppercase tracking-wider hover:bg-blue-800 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {aiReviewLoading ? "Evaluating details..." : "Simulate Referee Critique"}
                    </button>
                  </div>

                  {aiReviewResult && (
                    <div className="p-4 bg-gray-50 border border-gray-100 rounded-none space-y-3 text-xs">
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px] block">Grammatical & Style Tuning:</span>
                        <p className="text-gray-600 leading-relaxed font-sans mt-0.5">{aiReviewResult.grammarSuggestions}</p>
                      </div>
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px] block">Foreseen Referee Concerns & baseline requirements:</span>
                        <p className="text-amber-700 font-serif italic mt-0.5">{aiReviewResult.scientificWeaknesses}</p>
                      </div>
                      <div>
                        <span className="font-bold text-gray-400 uppercase text-[9px] block">Formatting / Structure improvements:</span>
                        <p className="text-gray-600 leading-relaxed font-sans mt-0.5">{aiReviewResult.formattingFixes}</p>
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: SYSTEM AUDIT & SENT EMAIL LOGS */}
          {/* ================================================================= */}
          {activeTab === "logs" && canAdmin && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-2xl font-serif italic font-bold">System Integrity Operations Workspace</h2>
                <p className="text-xs text-gray-400">Trace and review platform state alterations, user-role actions, and dispatch confirmations.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Audit Logs panel */}
                <div className="bg-white border border-[#E5E5E5] p-6 space-y-4 shadow-sm">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <h3 className="font-serif italic text-lg font-bold">RBAC Audit Logs Ledger</h3>
                    <span className="text-[10px] font-mono font-bold bg-gray-100 px-2 py-0.5 rounded">
                      {auditLogs.length} events
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[480px] overflow-y-auto">
                    {auditLogs.map(log => (
                      <div key={log.id} className="p-3 border border-gray-100 bg-gray-50/50 hover:bg-white text-xs space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                          <span className="font-bold uppercase bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded">{log.userRole}</span>
                        </div>
                        <p className="font-bold text-[#1A1A1A]">{log.action}: {log.userName}</p>
                        <p className="text-gray-500 font-sans">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Email logs panel */}
                <div className="bg-white border border-[#E5E5E5] p-6 space-y-4 shadow-sm">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <h3 className="font-serif italic text-lg font-bold">SMTP System Email Log</h3>
                    <span className="text-[10px] font-mono font-bold bg-gray-100 px-2 py-0.5 rounded">
                      {emailLogs.length} dispatched
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[480px] overflow-y-auto">
                    {emailLogs.map(mail => (
                      <div key={mail.id} className="p-3 border border-gray-100 bg-gray-50/50 hover:bg-white text-xs space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                          <span>Sent at: {new Date(mail.sentAt).toLocaleString()}</span>
                          <span className="font-bold uppercase text-green-700">Status: {mail.status}</span>
                        </div>
                        <p className="font-bold text-[#1A1A1A] truncate">Recipient: {mail.recipient}</p>
                        <p className="font-bold text-blue-800 font-serif italic mt-0.5">{mail.subject}</p>
                        <p className="text-gray-500 font-sans text-[11px] whitespace-pre-line border-t border-gray-50 pt-1.5 leading-relaxed mt-1">
                          {mail.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 5: PLATFORM SETTINGS */}
          {/* ================================================================= */}
          {activeTab === "settings" && (
            <div className="bg-white border border-[#E5E5E5] p-8 max-w-4xl mx-auto space-y-8 animate-fade-in shadow-sm">
              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-2xl font-serif italic font-bold">Platform Configuration Center</h2>
                <p className="text-xs text-gray-400">Settings and administrative parameter controls.</p>
              </div>

              {/* Institution Settings */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Verified Affiliated Institutions</h3>
                  <button
                    onClick={() => setShowInstModal(true)}
                    className="px-3 py-1 bg-[#1A1A1A] text-white hover:bg-gray-800 rounded text-xs font-semibold flex items-center space-x-1"
                  >
                    <Plus size={12} />
                    <span>Verify Institution</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {institutions.map(inst => (
                    <div key={inst.id} className="p-3 bg-gray-50 border border-gray-100 rounded flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold text-[#1A1A1A]">{inst.name}</p>
                        <p className="text-[10px] text-gray-400">{inst.country} · {inst.domain}</p>
                      </div>
                      <span className="px-1.5 py-0.5 bg-green-50 text-green-700 text-[9px] font-bold uppercase rounded border border-green-200">
                        Active
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security parameters */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Security & Authentication Protocols</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-sans">
                  <div className="p-4 border border-gray-100 bg-gray-50/20 rounded flex justify-between items-center">
                    <div>
                      <p className="font-bold text-[#1A1A1A]">Two-Factor Authentication (2FA)</p>
                      <p className="text-gray-400 text-[10px] mt-0.5">Mandatory security checks for peer evaluators</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-blue-700">ENABLED</span>
                  </div>

                  <div className="p-4 border border-gray-100 bg-gray-50/20 rounded flex justify-between items-center">
                    <div>
                      <p className="font-bold text-[#1A1A1A]">Strict Double-Blind Privacy Masking</p>
                      <p className="text-gray-400 text-[10px] mt-0.5">Author metadata stripped from PDF preview states</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-blue-700">ACTIVE</span>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* ================================================================= */}
      {/* MODAL WORKSPACES */}
      {/* ================================================================= */}

      {/* 1. SUBMIT PAPER MANUSCRIPT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-submit-paper"
            onSubmit={handleSubmitPaper}
            className="bg-white border border-[#E5E5E5] p-8 max-w-2xl w-full space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="border-b border-gray-100 pb-4">
              <h3 className="text-2xl font-serif italic font-bold">Register Scientific Manuscript</h3>
              <p className="text-xs text-gray-400">Complete all required fields. Files uploaded are validated for conformity against platform guidelines.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Title of Manuscript *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Spatio-temporal Monsoon Transformer models..."
                  value={newPaperTitle}
                  onChange={(e) => setNewPaperTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Abstract Text *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste the abstract block here..."
                  value={newPaperAbstract}
                  onChange={(e) => setNewPaperAbstract(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Subject Track *</label>
                  <select
                    value={newPaperTrack}
                    onChange={(e) => setNewPaperTrack(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
                  >
                    {selectedConference?.tracks.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Keywords (Comma Separated) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AI, Climate, Attention"
                    value={newPaperKeywords}
                    onChange={(e) => setNewPaperKeywords(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Co-Authors array section */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center border-b border-gray-50 pb-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400">Co-Authors & Affiliations</span>
                  <button
                    type="button"
                    onClick={() => setNewPaperAuthors([...newPaperAuthors, { name: "", email: "", affiliation: "", isCorresponding: false }])}
                    className="text-blue-700 hover:text-blue-900 font-bold text-[10px] uppercase tracking-wider"
                  >
                    + Add Author
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {newPaperAuthors.map((author, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2 bg-gray-50 p-2 rounded">
                      <input
                        type="text"
                        required
                        placeholder="Name"
                        value={author.name}
                        onChange={(e) => {
                          const cpy = [...newPaperAuthors];
                          cpy[idx].name = e.target.value;
                          setNewPaperAuthors(cpy);
                        }}
                        className="px-2 py-1 text-[11px] border border-gray-200 bg-white rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email"
                        value={author.email}
                        onChange={(e) => {
                          const cpy = [...newPaperAuthors];
                          cpy[idx].email = e.target.value;
                          setNewPaperAuthors(cpy);
                        }}
                        className="px-2 py-1 text-[11px] border border-gray-200 bg-white rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Affiliation"
                        value={author.affiliation}
                        onChange={(e) => {
                          const cpy = [...newPaperAuthors];
                          cpy[idx].affiliation = e.target.value;
                          setNewPaperAuthors(cpy);
                        }}
                        className="px-2 py-1 text-[11px] border border-gray-200 bg-white rounded focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulated draft upload selection */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">PDF Manuscript File *</label>
                <div className="p-4 border border-dashed border-gray-200 text-center rounded bg-gray-50 hover:bg-white transition-all">
                  <p className="text-xs text-gray-400 font-bold">Simulated Drag & Drop Manuscript here</p>
                  <p className="text-[10px] text-gray-400 italic font-serif mt-1">Accepts PDF format (Max size 10MB)</p>
                </div>
              </div>

            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] text-white hover:bg-gray-800 text-xs font-semibold rounded"
              >
                Confirm Submission
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. ASSIGN REVIEWERS MODAL */}
      {showAssignModal && selectedPaper && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E5] p-8 max-w-lg w-full space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Assign Peer Reviewers</h3>
              <p className="text-xs text-gray-400">Select experts to conduct strict double-blind evaluation scorecards.</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold text-[#1A1A1A]">Select Reviewers (requires min 2):</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {users
                  .filter(u => u.role === UserRole.REVIEWER || u.role === UserRole.SUPER_ADMIN)
                  .map(rev => {
                    const active = selectedPaper.assignedReviewers.includes(rev.id);
                    return (
                      <div key={rev.id} className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-100 rounded">
                        <div>
                          <p className="text-xs font-bold text-[#1A1A1A]">{rev.name}</p>
                          <p className="text-[10px] text-gray-400">{rev.affiliation}</p>
                        </div>
                        <button
                          onClick={() => {
                            const current = [...selectedPaper.assignedReviewers];
                            if (current.includes(rev.id)) {
                              handleAssignReviewers(current.filter(id => id !== rev.id));
                            } else {
                              handleAssignReviewers([...current, rev.id]);
                            }
                          }}
                          className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                            active 
                              ? "bg-blue-600 text-white" 
                              : "bg-white border border-gray-200 text-[#1A1A1A] hover:bg-gray-50"
                          }`}
                        >
                          {active ? "Assigned" : "Assign"}
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 bg-[#1A1A1A] text-white rounded text-xs font-semibold hover:bg-gray-800"
              >
                Close Queue Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. EVALUATE MANUSCRIPT MODAL */}
      {showReviewModal && selectedPaper && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-evaluate-manuscript"
            onSubmit={handleSubmitReview}
            className="bg-white border border-[#E5E5E5] p-8 max-w-2xl w-full space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="border-b border-gray-100 pb-4">
              <h3 className="text-2xl font-serif italic font-bold">Submit Referee Scorecard</h3>
              <p className="text-xs text-gray-400">Strictly score each academic criterion on a scale of 1-10. Detailed notes assist chair decisions.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Dynamic criteria sliders */}
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Evaluation Criteria (1-10)</p>
                {Object.keys(reviewScores).map(crit => {
                  const key = crit as keyof ReviewScores;
                  return (
                    <div key={crit} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-gray-600">
                        <span className="capitalize">{crit.replace(/([A-Z])/g, " $1")}</span>
                        <span className="text-blue-700 font-bold">{reviewScores[key]} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={reviewScores[key]}
                        onChange={(e) => setReviewScores({ ...reviewScores, [key]: parseInt(e.target.value) })}
                        className="w-full accent-blue-700 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Recommendation decision fields */}
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Outcome & Peer Comments</p>
                
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Recommended Action</label>
                  <select
                    value={reviewDecision}
                    onChange={(e: any) => setReviewDecision(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
                  >
                    <option value="Accept">Accept Manuscript</option>
                    <option value="Minor Revision">Minor Revision</option>
                    <option value="Major Revision">Major Revision</option>
                    <option value="Reject">Reject</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Comments to Authors</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Enter detailed suggestions, weaknesses and required edits..."
                    value={reviewComments}
                    onChange={(e) => setReviewComments(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Confidential Comments to Editors</label>
                  <textarea
                    rows={2}
                    placeholder="Internal editorial remarks regarding contribution scale..."
                    value={reviewConfidential}
                    onChange={(e) => setReviewConfidential(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  ></textarea>
                </div>

              </div>

            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded"
              >
                File Evaluation Scorecard
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. CHAIR EDITORIAL DECISION MODAL */}
      {showDecisionModal && selectedPaper && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-editorial-decision"
            onSubmit={handleMakeDecision}
            className="bg-white border border-[#E5E5E5] p-8 max-w-lg w-full space-y-6"
          >
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Publish Editorial Decision</h3>
              <p className="text-xs text-gray-400">Formalize decision for ID {selectedPaper.id}. Authors are immediately dispatched email warnings and dashboard triggers.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Status Decree Action</label>
                <select
                  value={editDecision}
                  onChange={(e: any) => setEditDecision(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
                >
                  <option value="Accept">Accept</option>
                  <option value="Minor Revision">Minor Revision</option>
                  <option value="Major Revision">Major Revision</option>
                  <option value="Reject">Reject</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Decision Comments & Instructions</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Paste final editorial requirements or reject synthesis reasons..."
                  value={editDecisionComments}
                  onChange={(e) => setEditDecisionComments(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowDecisionModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] text-white hover:bg-gray-800 text-xs font-semibold rounded"
              >
                Publish Decision Decree
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. SUBMIT REVISION MODAL */}
      {showRevisionModal && selectedPaper && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-submit-revision"
            onSubmit={handleUploadRevision}
            className="bg-white border border-[#E5E5E5] p-8 max-w-lg w-full space-y-6"
          >
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Submit Revised Manuscript</h3>
              <p className="text-xs text-gray-400">Upload revision version v{selectedPaper.currentVersionNumber + 1}. Detail the changes made point-by-point against referee scores.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Revised Manuscript File Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Manuscript_v2_MonsoonFormer_Revised.pdf"
                  value={revisionFilename}
                  onChange={(e) => setRevisionFilename(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Response to Referee Evaluation Notes</label>
                <textarea
                  required
                  rows={4}
                  placeholder="State point-by-point responses addressing GNN baselines, formatting updates, or parameter extensions..."
                  value={revisionComments}
                  onChange={(e) => setRevisionComments(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowRevisionModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 text-white hover:bg-amber-700 text-xs font-semibold rounded"
              >
                Publish Revised Version
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. COPYRIGHT & CAMERA-READY SIGN MODAL */}
      {showCopyrightModal && selectedPaper && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-copyright-sign"
            onSubmit={handleSignCopyright}
            className="bg-white border border-[#E5E5E5] p-8 max-w-lg w-full space-y-6"
          >
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Copyright & Camera-Ready Clearance</h3>
              <p className="text-xs text-gray-400">Formalize camera-ready formatting and release publishing copyrights to the secretariat.</p>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-100 rounded text-xs space-y-3 font-serif leading-relaxed">
              <p className="font-bold">PUBLISHING AGREEMENT STATUS: PENDING SIGNATURE</p>
              <p className="text-gray-500">
                The authors hereby release non-exclusive digital distribution publishing rights to the Global Research Alliance for dissemination under open license. I confirm that all baseline math simulations are original.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                required
                id="sign-check"
                className="accent-blue-700 cursor-pointer"
              />
              <label htmlFor="sign-check" className="text-xs text-[#1A1A1A] font-bold select-none cursor-pointer">
                I authorize signature execution as Corresponding Author
              </label>
            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowCopyrightModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white text-xs font-semibold rounded"
              >
                Sign and Clear
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7. NEW CONFERENCE MODAL */}
      {showConfModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-new-conference"
            onSubmit={handleCreateConference}
            className="bg-white border border-[#E5E5E5] p-8 max-w-lg w-full space-y-6"
          >
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Establish Research Conference</h3>
              <p className="text-xs text-gray-400">Generate a new scholarly conference tracking tracks and deadlines.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Conference Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IEEE Transactions on Distributed Ledger Paradigms..."
                  value={newConfTitle}
                  onChange={(e) => setNewConfTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Acronym *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BFT-GRID 2026"
                    value={newConfAcronym}
                    onChange={(e) => setNewConfAcronym(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Organizer Council *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Global Research Alliance"
                    value={newConfOrganizer}
                    onChange={(e) => setNewConfOrganizer(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Brief Description</label>
                <textarea
                  rows={2}
                  placeholder="Statement of scope..."
                  value={newConfDesc}
                  onChange={(e) => setNewConfDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                ></textarea>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="double-check"
                  checked={newConfDoubleBlind}
                  onChange={(e) => setNewConfDoubleBlind(e.target.checked)}
                  className="accent-blue-700 cursor-pointer"
                />
                <label htmlFor="double-check" className="text-xs text-[#1A1A1A] font-bold select-none cursor-pointer">
                  Enforce Double Blind Peer Evaluation (Mask author identities)
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowConfModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] text-white hover:bg-gray-800 text-xs font-semibold rounded"
              >
                Create Conference
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 8. VERIFY INSTITUTION MODAL */}
      {showInstModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            id="form-new-institution"
            onSubmit={handleCreateInstitution}
            className="bg-white border border-[#E5E5E5] p-8 max-w-md w-full space-y-6"
          >
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-xl font-serif italic font-bold">Verify Scholarly Institution</h3>
              <p className="text-xs text-gray-400">Add trusted higher-education or laboratory networks allowed to register corresponding authors.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Institution Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quaid-e-Awam University"
                  value={newInstName}
                  onChange={(e) => setNewInstName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Country Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pakistan"
                    value={newInstCountry}
                    onChange={(e) => setNewInstCountry(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Verified Domain *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. quest.edu.pk"
                    value={newInstDomain}
                    onChange={(e) => setNewInstDomain(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E5E5] rounded bg-white text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setShowInstModal(false)}
                className="px-4 py-2 border border-[#E5E5E5] text-xs font-semibold rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#1A1A1A] text-white hover:bg-gray-800 text-xs font-semibold rounded"
              >
                Clear Institution
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
