/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  CHAIR = "CHAIR",
  EDITORIAL_BOARD = "EDITORIAL_BOARD",
  REVIEWER = "REVIEWER",
  AUTHOR = "AUTHOR",
  COMMITTEE = "COMMITTEE"
}

export enum PaperStatus {
  DRAFT = "Draft",
  SUBMITTED = "Submitted",
  UNDER_SCREENING = "Under Initial Screening",
  AWAITING_ASSIGNMENT = "Awaiting Reviewer Assignment",
  UNDER_REVIEW = "Under Review",
  REVIEWS_COMPLETED = "Reviews Completed",
  MINOR_REVISION = "Minor Revision",
  MAJOR_REVISION = "Major Revision",
  REVISION_SUBMITTED = "Revision Submitted",
  RE_REVIEW = "Re-review",
  ACCEPTED = "Accepted",
  REJECTED = "Rejected",
  CAMERA_READY_REQUIRED = "Camera Ready Required",
  READY_FOR_PUBLICATION = "Ready for Publication",
  PUBLISHED = "Published",
  WITHDRAWN = "Withdrawn"
}

export interface User {
  id: string;
  email: string;
  name: string;
  affiliation: string;
  role: UserRole;
  orcid?: string;
  twoFactorEnabled?: boolean;
}

export interface AuthorDetails {
  name: string;
  email: string;
  affiliation: string;
  isCorresponding: boolean;
}

export interface PaperFile {
  id: string;
  name: string;
  type: "pdf" | "docx" | "zip" | "source" | "supplementary";
  size: string;
  uploadedAt: string;
  version: number;
}

export interface ReviewScores {
  originality: number; // 1-10
  novelty: number; // 1-10
  technicalQuality: number; // 1-10
  methodology: number; // 1-10
  literatureReview: number; // 1-10
  presentation: number; // 1-10
  references: number; // 1-10
  grammar: number; // 1-10
  contribution: number; // 1-10
}

export interface ReviewReport {
  id: string;
  reviewerId: string;
  reviewerName: string;
  round: number;
  scores: ReviewScores;
  overallRating: number; // average score or specific overall recommendation score
  suggestedDecision: "Accept" | "Minor Revision" | "Major Revision" | "Reject";
  commentsToAuthor: string;
  confidentialComments: string;
  submittedAt: string;
}

export interface PaperVersion {
  versionNumber: number; // 1, 2, 3...
  submittedAt: string;
  files: PaperFile[];
  reviews: ReviewReport[];
  editorialDecision?: "Accept" | "Minor Revision" | "Major Revision" | "Reject";
  decisionComments?: string;
  decidedAt?: string;
}

export interface Submission {
  id: string;
  conferenceId: string;
  title: string;
  abstract: string;
  trackId: string;
  keywords: string[];
  authors: AuthorDetails[];
  status: PaperStatus;
  submitterId: string;
  similarityIndex: number; // e.g. 14 (representing 14%)
  plagiarismStatus: "Pass" | "Warning" | "Flagged";
  plagiarismSummary?: string;
  versions: PaperVersion[];
  currentVersionNumber: number;
  assignedReviewers: string[]; // User IDs
  copyrightSigned: boolean;
  cameraReadySubmitted: boolean;
  publishedAt?: string;
  doi?: string;
}

export interface Track {
  id: string;
  name: string;
  description: string;
}

export interface Deadline {
  id: string;
  title: string;
  date: string;
  description: string;
}

export interface ReviewCriteria {
  id: string;
  name: string;
  minScore: number;
  maxScore: number;
  description: string;
}

export interface Conference {
  id: string;
  title: string;
  acronym: string;
  description: string;
  organizer: string;
  status: "Upcoming" | "Active" | "Completed";
  tracks: Track[];
  deadlines: Deadline[];
  reviewCriteria: ReviewCriteria[];
  isDoubleBlind: boolean;
  acceptanceRate?: string;
  submissionsCount?: number;
}

export interface DiscussionMessage {
  id: string;
  submissionId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  ipAddress?: string;
}

export interface EmailLog {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  sentAt: string;
  status: "Sent" | "Failed";
}

export interface Institution {
  id: string;
  name: string;
  country: string;
  domain: string;
}
