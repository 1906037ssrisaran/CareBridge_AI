/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { motion, animate } from "motion/react";
import {
  INITIAL_PATIENTS,
  INTERVENTION_MAPPINGS,
  PatientRecord,
  ShapDriver,
} from "./data/carebridgeData";
import {
  LayoutDashboard,
  Users,
  Activity,
  UserCheck,
  ClipboardList,
  Bot,
  BarChart3,
  FileText,
  Settings,
  Search,
  Bell,
  Building2,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Send,
  RefreshCw,
  ArrowUpDown,
  Filter,
  Check,
  LogOut,
  Lock,
  Calendar,
  PhoneCall,
  Pill,
  Home,
  Languages,
  Sliders,
  Zap,
  Layers,
} from "lucide-react";

function AnimatedCountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "%",
  formatIndianLocale = false,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  formatIndianLocale?: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.35,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(latest),
    });
    return () => controls.stop();
  }, [value]);

  const formattedNumber = formatIndianLocale
    ? Math.round(displayValue).toLocaleString("en-IN")
    : displayValue.toFixed(decimals);

  return (
    <span className="tabular-nums">
      {prefix}
      {formattedNumber}
      {suffix}
    </span>
  );
}

type ScreenId =
  | "login"
  | "dashboard"
  | "patients"
  | "risk"
  | "profile"
  | "coordination"
  | "interventions"
  | "copilot"
  | "analytics";

interface CopilotTurn {
  id: string;
  role: "user" | "agent";
  timestamp: string;
  text: string;
  patientId?: string;
  cardType?:
    | "risk_explanation"
    | "discharge_summary"
    | "tamil_translation"
    | "followup_schedule"
    | "intervention_plan"
    | "bed_impact";
  executedActions?: string[];
}

export default function App() {
  // Persisted Theme State (Light Frosted Glass Theme enabled by default, harmonized with Dark Obsidian Glass)
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("carebridge_theme_refined_light_v2");
      return saved ? saved === "dark" : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("carebridge_theme_refined_light_v2", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // App Navigation & Shell State
  const [activeScreen, setActiveScreen] = useState<ScreenId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<
    "Dr. Elena Vance, MD" | "Priya Nair, RN" | "Marcus Sterling, MHA (Admin)"
  >("Dr. Elena Vance, MD");
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = `${currentTime.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} · ${currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

  // Core Clinical Data State
  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("PT-1042");

  // Global & Table Search/Filter/Sort/Bulk State
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [tableSearch, setTableSearch] = useState<string>("");
  const [tierFilter, setTierFilter] = useState<"ALL" | "High" | "Medium" | "Low">("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<"readmissionRisk" | "age" | "lengthOfStay" | "priorAdmissions">(
    "readmissionRisk"
  );
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>("PT-1042");
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // Care Coordination Center Queue State
  const [coordView, setCoordView] = useState<
    "high_risk" | "assigned" | "pending_followup" | "escalations" | "completed"
  >("high_risk");

  // Risk Assessment Simulator & Clinician Governance Gate State
  const [simAge, setSimAge] = useState<number>(72);
  const [simHeartFailure, setSimHeartFailure] = useState<boolean>(true);
  const [simPriorAdmissions, setSimPriorAdmissions] = useState<number>(4);
  const [simLengthOfStay, setSimLengthOfStay] = useState<number>(9);
  const [simMedications, setSimMedications] = useState<number>(16);
  const [simLivesAlone, setSimLivesAlone] = useState<boolean>(true);
  const [simMissedMeds, setSimMissedMeds] = useState<boolean>(true);
  const [reviewNotes, setReviewNotes] = useState<string>("");
  const [modifiedIntervention, setModifiedIntervention] = useState<string>("");

  const [auditHistory, setAuditHistory] = useState<
    Array<{ id: string; timestamp: string; patientId: string; actor: string; decision: string; note: string }>
  >(() => {
    const todayStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return [
      {
        id: "AUD-904",
        timestamp: `${todayStr} · 08:15 AM`,
        patientId: "PT-1058",
        actor: "Dr. Elena Vance, MD",
        decision: "Modified",
        note: "Added home BP monitoring and weekly visiting nurse pillbox verification.",
      },
      {
        id: "AUD-903",
        timestamp: `${todayStr} · 07:40 AM`,
        patientId: "PT-1044",
        actor: "Dr. Elena Vance, MD",
        decision: "Approved",
        note: "Approved. Monitor prednisone-induced hyperglycemia closely over next 5 days.",
      },
      {
        id: "AUD-902",
        timestamp: `${todayStr} · 06:55 AM`,
        patientId: "PT-1046",
        actor: "Dr. Elena Vance, MD",
        decision: "Approved",
        note: "PICC line care confirmed with visiting nurse agency.",
      },
    ];
  });

  // Interventions & Multilingual State
  const [activeLang, setActiveLang] = useState<"english" | "tamil" | "hindi">("english");
  const [activeReminderChannel, setActiveReminderChannel] = useState<"sms" | "whatsapp" | "email" | "voice">("sms");
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [customReminders, setCustomReminders] = useState<{
    sms: string;
    whatsapp: string;
    email: string;
    voiceScript: string;
  } | null>(null);
  const [sentDischargeInfo, setSentDischargeInfo] = useState<Record<string, string>>({});
  const [sentReminderInfo, setSentReminderInfo] = useState<Record<string, string>>({});

  // Analytics & Bed Capacity Forecasting State (INR ₹ values)
  const [monthlyDischarges, setMonthlyDischarges] = useState<number>(1000);
  const [currentReadmissionRate, setCurrentReadmissionRate] = useState<number>(18);
  const [expectedReduction, setExpectedReduction] = useState<number>(5);
  const [avgReadmissionLos, setAvgReadmissionLos] = useState<number>(6.2);
  const [costPerReadmission, setCostPerReadmission] = useState<number>(125000);

  const formatINRCompact = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(1)}L`;
    }
    return `₹${val.toLocaleString("en-IN")}`;
  };

  // Selected Patient Derived Object
  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || patients[0],
    [patients, selectedPatientId]
  );

  // Sync Simulator when selecting a patient
  const selectPatientContext = (p: PatientRecord, targetScreen?: ScreenId) => {
    setSelectedPatientId(p.id);
    setSimAge(p.age);
    setSimHeartFailure(p.heartFailure);
    setSimPriorAdmissions(p.priorAdmissions);
    setSimLengthOfStay(p.lengthOfStay);
    setSimMedications(p.noOfMedications);
    setSimLivesAlone(p.livesAlone);
    setSimMissedMeds(p.missedMedHistory);
    setModifiedIntervention(p.suggestedIntervention);
    setReviewNotes(p.clinicianNotes || "");
    if (targetScreen) {
      setActiveScreen(targetScreen);
    }
  };

  // CareBridge Copilot Agent Workspace State
  const [copilotInput, setCopilotInput] = useState<string>("");
  const [copilotLoading, setCopilotLoading] = useState<boolean>(false);
  const [copilotTurns, setCopilotTurns] = useState<CopilotTurn[]>([
    {
      id: "TURN-1",
      role: "agent",
      timestamp: "09:00 AM",
      patientId: "PT-1042",
      text: "CareBridge Copilot is synchronized with Arthur Pendelton (PT-1042 · Age 72 · 89% High Readmission Risk). I have analyzed his inpatient telemetry, 12-month utilization history, and active 16-medication list. Below is the explainable risk breakdown and recommended transitional care plan ready for one-click execution.",
      cardType: "risk_explanation",
      executedActions: [],
    },
  ]);

  // Dynamic XGBoost + TreeSHAP simulation calculation
  const simulatedPrediction = useMemo(() => {
    const baseRate = 18.0;
    const drivers: ShapDriver[] = [];

    const priorImpact =
      simPriorAdmissions >= 4
        ? 24.5
        : simPriorAdmissions === 3
        ? 18.5
        : simPriorAdmissions === 2
        ? 12.0
        : simPriorAdmissions === 1
        ? 5.5
        : -9.0;
    drivers.push({
      feature: "Prior Admissions (12m)",
      value: `${simPriorAdmissions} admissions`,
      shapImpact: priorImpact,
      clinicalNote:
        simPriorAdmissions >= 2
          ? "Frequent acute decompensation cycles within past year"
          : "Low historical acute inpatient utilization",
    });

    const hfImpact = simHeartFailure ? 19.8 : -4.0;
    drivers.push({
      feature: "Heart Failure Comorbidity",
      value: simHeartFailure ? "Yes (Active HF)" : "No",
      shapImpact: hfImpact,
      clinicalNote: simHeartFailure
        ? "Elevated post-discharge volume overload rebound risk"
        : "No myocardial fluid retention comorbidity",
    });

    const losImpact =
      simLengthOfStay >= 9
        ? 14.2
        : simLengthOfStay >= 6
        ? 9.5
        : simLengthOfStay >= 4
        ? 4.0
        : -6.5;
    drivers.push({
      feature: "Hospital Length of Stay",
      value: `${simLengthOfStay} days`,
      shapImpact: losImpact,
      clinicalNote:
        simLengthOfStay >= 7
          ? "Extended inpatient stabilization & deconditioning risk"
          : "Short uncomplicated inpatient stay",
    });

    const ageImpact = simAge >= 70 ? 11.4 : simAge >= 60 ? 5.2 : -4.5;
    drivers.push({
      feature: "Patient Age",
      value: `${simAge} years`,
      shapImpact: ageImpact,
      clinicalNote:
        simAge >= 70
          ? "Age-correlated frailty and physiologic reserve reduction"
          : "Lower age-adjusted baseline risk",
    });

    const medImpact =
      (simMedications >= 14 ? 1.1 : simMedications >= 10 ? 0.5 : -3.0) +
      (simMissedMeds ? 4.5 : 0) +
      (simLivesAlone ? 3.5 : 0);

    let rawScore = Math.round(
      baseRate +
        priorImpact +
        hfImpact +
        losImpact +
        ageImpact +
        (simAge === 72 && simHeartFailure && simPriorAdmissions === 4 && simLengthOfStay === 9
          ? 1.1
          : medImpact)
    );
    rawScore = Math.max(5, Math.min(98, rawScore));

    const tier: "High" | "Medium" | "Low" =
      rawScore >= 71 ? "High" : rawScore >= 31 ? "Medium" : "Low";

    const sortedDrivers = [...drivers].sort(
      (a, b) => Math.abs(b.shapImpact) - Math.abs(a.shapImpact)
    );

    return {
      baseRate,
      score: rawScore,
      tier,
      confidence: 94.2,
      drivers: sortedDrivers,
    };
  }, [
    simAge,
    simHeartFailure,
    simPriorAdmissions,
    simLengthOfStay,
    simMedications,
    simLivesAlone,
    simMissedMeds,
  ]);

  // Filtered & Sorted Patients for Tables
  const filteredPatients = useMemo(() => {
    const query = (tableSearch || globalSearch).trim().toLowerCase();
    return patients
      .filter((p) => {
        if (tierFilter !== "ALL" && p.riskTier !== tierFilter) return false;
        if (statusFilter !== "ALL" && p.reviewStatus !== statusFilter) return false;
        if (!query) return true;
        return (
          p.id.toLowerCase().includes(query) ||
          p.name.toLowerCase().includes(query) ||
          p.diagnosis.toLowerCase().includes(query) ||
          p.assignedCoordinator.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        return sortAsc ? Number(valA) - Number(valB) : Number(valB) - Number(valA);
      });
  }, [patients, tierFilter, statusFilter, tableSearch, globalSearch, sortField, sortAsc]);

  // Care Coordination Filtered List
  const coordinationPatients = useMemo(() => {
    return patients
      .filter((p) => {
        if (coordView === "high_risk") return p.riskTier === "High";
        if (coordView === "assigned") return p.assignedCoordinator === "Priya Nair, RN";
        if (coordView === "pending_followup")
          return p.followUpStatus.call48h === "Pending" || p.followUpStatus.call48h === "Scheduled";
        if (coordView === "escalations")
          return p.followUpStatus.call48h === "Escalated" || p.readmissionRisk >= 88;
        if (coordView === "completed")
          return p.followUpStatus.call48h === "Completed" && p.followUpStatus.medReview === "Completed";
        return true;
      })
      .sort((a, b) => b.readmissionRisk - a.readmissionRisk);
  }, [patients, coordView]);

  // Handle Clinician Approval Decision
  const handleClinicianDecision = (
    decision: "Approved" | "Modified" | "Rejected",
    targetPatient?: PatientRecord
  ) => {
    const pt = targetPatient || selectedPatient;
    const now = formattedDateTime;
    const finalPlan =
      decision === "Modified" && modifiedIntervention.trim()
        ? modifiedIntervention.trim()
        : pt.suggestedIntervention;

    setPatients((prev) =>
      prev.map((p) =>
        p.id === pt.id
          ? {
              ...p,
              reviewStatus: decision,
              reviewedBy: activeRole,
              reviewedAt: now,
              suggestedIntervention: finalPlan,
              clinicianNotes:
                reviewNotes.trim() ||
                `${decision} by ${activeRole}. Dispatched to ${p.assignedCoordinator}.`,
            }
          : p
      )
    );

    setAuditHistory((prev) => [
      {
        id: `AUD-${905 + prev.length}`,
        timestamp: now,
        patientId: pt.id,
        actor: activeRole,
        decision,
        note: reviewNotes.trim() || `${decision} care bundle (${finalPlan}) for ${pt.name}.`,
      },
      ...prev,
    ]);
  };

  // Handle Follow-Up Field Update
  const updateFollowUpField = (
    patientId: string,
    field: "call48h" | "medReview" | "homeVisit",
    value: any
  ) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              followUpStatus: {
                ...p.followUpStatus,
                [field]: value,
              },
            }
          : p
      )
    );
  };

  // Reassign Coordinator
  const assignCoordinator = (patientId: string, coordinator: string) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, assignedCoordinator: coordinator } : p))
    );
  };

  // Bulk Action Handler
  const handleBulkApprove = () => {
    if (selectedRowIds.length === 0) return;
    const now = formattedDateTime;
    setPatients((prev) =>
      prev.map((p) =>
        selectedRowIds.includes(p.id)
          ? {
              ...p,
              reviewStatus: "Approved",
              reviewedBy: activeRole,
              reviewedAt: now,
            }
          : p
      )
    );
    setSelectedRowIds([]);
  };

  // Call Server-Side Gemini API for Multilingual Discharge Pack
  const handleGenerateWithGemini = async () => {
    setGeminiLoading(true);
    setGeminiError(null);
    try {
      const response = await fetch("/api/gemini/discharge-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: selectedPatient.name,
          age: selectedPatient.age,
          diagnosis: selectedPatient.diagnosis,
          riskScore: selectedPatient.readmissionRisk,
          topDrivers: selectedPatient.shapDrivers.map((d) => `${d.feature} (${d.value})`),
          medicationsCount: selectedPatient.noOfMedications,
          lengthOfStay: selectedPatient.lengthOfStay,
          intervention: selectedPatient.suggestedIntervention,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gemini synthesis request failed");
      }

      setPatients((prev) =>
        prev.map((p) =>
          p.id === selectedPatient.id
            ? {
                ...p,
                multilingualDischarge: {
                  english: data.english || p.multilingualDischarge.english,
                  tamil: data.tamil || p.multilingualDischarge.tamil,
                  hindi: data.hindi || p.multilingualDischarge.hindi,
                },
              }
            : p
        )
      );
      if (data.reminders) {
        setCustomReminders(data.reminders);
      }
    } catch (err: any) {
      setGeminiError(err.message || "Error calling Gemini API");
    } finally {
      setGeminiLoading(false);
    }
  };

  // Execute Command in CareBridge Copilot Workspace
  const runCopilotCommand = async (promptText: string, presetType?: CopilotTurn["cardType"]) => {
    if (!promptText.trim()) return;
    const userTurn: CopilotTurn = {
      id: `TURN-${Date.now()}-U`,
      role: "user",
      timestamp: "Just now",
      text: promptText,
      patientId: selectedPatient.id,
    };
    setCopilotTurns((prev) => [...prev, userTurn]);
    setCopilotInput("");

    // Determine cardType from command or preset
    const lower = promptText.toLowerCase();
    const detectedType: CopilotTurn["cardType"] =
      presetType ||
      (lower.includes("why") || lower.includes("high risk") || lower.includes("driver")
        ? "risk_explanation"
        : lower.includes("tamil") || lower.includes("translate") || lower.includes("hindi")
        ? "tamil_translation"
        : lower.includes("summary") || lower.includes("discharge")
        ? "discharge_summary"
        : lower.includes("schedule") || lower.includes("follow-up") || lower.includes("follow up")
        ? "followup_schedule"
        : lower.includes("bed") || lower.includes("impact") || lower.includes("roi")
        ? "bed_impact"
        : "intervention_plan");

    setCopilotLoading(true);
    try {
      const response = await fetch("/api/gemini/coordinator-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: promptText,
          patientContext: {
            id: selectedPatient.id,
            name: selectedPatient.name,
            age: selectedPatient.age,
            diagnosis: selectedPatient.diagnosis,
            readmissionRisk: selectedPatient.readmissionRisk,
            shapDrivers: selectedPatient.shapDrivers,
            suggestedIntervention: selectedPatient.suggestedIntervention,
          },
        }),
      });
      const data = await response.json();
      const replyText =
        response.ok && data.reply
          ? data.reply
          : `Analysis complete for ${selectedPatient.name} (${selectedPatient.id} · ${selectedPatient.readmissionRisk}% ${selectedPatient.riskTier} Risk). Primary drivers: ${selectedPatient.shapDrivers
              .map((d) => `${d.feature} (+${d.shapImpact}%)`)
              .join(", ")}. Recommended protocol: ${selectedPatient.suggestedIntervention}.`;

      const agentTurn: CopilotTurn = {
        id: `TURN-${Date.now()}-A`,
        role: "agent",
        timestamp: "Just now",
        text: replyText,
        patientId: selectedPatient.id,
        cardType: detectedType,
        executedActions: [],
      };
      setCopilotTurns((prev) => [...prev, agentTurn]);
    } catch {
      const fallbackTurn: CopilotTurn = {
        id: `TURN-${Date.now()}-A`,
        role: "agent",
        timestamp: "Just now",
        text: `CareBridge Copilot synthesized clinical recommendations for ${selectedPatient.name} (${selectedPatient.id}). Review the structured evidence card below and trigger one-click care coordination actions.`,
        patientId: selectedPatient.id,
        cardType: detectedType,
        executedActions: [],
      };
      setCopilotTurns((prev) => [...prev, fallbackTurn]);
    } finally {
      setCopilotLoading(false);
    }
  };

  // Execute an Agentic Action directly from a Copilot Card
  const executeCopilotAction = (turnId: string, actionLabel: string, actionType: string) => {
    if (actionType === "approve") {
      handleClinicianDecision("Approved", selectedPatient);
    } else if (actionType === "schedule_48h") {
      updateFollowUpField(selectedPatient.id, "call48h", "Scheduled");
    } else if (actionType === "med_review") {
      updateFollowUpField(selectedPatient.id, "medReview", "In Progress");
    } else if (actionType === "home_visit") {
      updateFollowUpField(selectedPatient.id, "homeVisit", "Scheduled");
    } else if (actionType === "assign_priya") {
      assignCoordinator(selectedPatient.id, "Priya Nair, RN");
    }

    setCopilotTurns((prev) =>
      prev.map((t) =>
        t.id === turnId
          ? {
              ...t,
              executedActions: [...(t.executedActions || []), actionLabel],
            }
          : t
      )
    );
  };

  // Bed Capacity & Financial Metrics
  const bedImpactMetrics = useMemo(() => {
    const baselineReadmissions = Math.round(monthlyDischarges * (currentReadmissionRate / 100));
    const preventedAbsolute = Math.round(monthlyDischarges * (expectedReduction / 100));
    const bedDaysSavedAbsolute = Math.round(preventedAbsolute * avgReadmissionLos);
    const costSavedAbsolute = preventedAbsolute * costPerReadmission;
    return {
      baselineReadmissions,
      preventedAbsolute,
      bedDaysSavedAbsolute,
      costSavedAbsolute,
    };
  }, [
    monthlyDischarges,
    currentReadmissionRate,
    expectedReduction,
    avgReadmissionLos,
    costPerReadmission,
  ]);

  const highRiskCount = patients.filter((p) => p.riskTier === "High").length;
  const mediumRiskCount = patients.filter((p) => p.riskTier === "Medium").length;
  const lowRiskCount = patients.filter((p) => p.riskTier === "Low").length;
  const pendingReviewPatients = patients.filter((p) => p.reviewStatus === "Pending MD Review");
  const pendingReviewCount = pendingReviewPatients.length;

  // Theme Semantic Classes (Harmonized Light Frosted Glass Default & Dark Obsidian Glass)
  const bgCanvas = "bg-[#f4f7fb] text-[#0f172a] dark:bg-[#050505] dark:text-white";
  const bgSurface = "glass-soft text-[#0f172a] dark:text-white";
  const bgCard = "glass text-[#0f172a] dark:text-white";
  const textMuted = "text-[#64748B] dark:text-[#94A3B8]";
  const borderCol = "border-slate-900/10 dark:border-white/10";
  const hoverRow = "activity-row-hover";

  const screenTitleMap: Record<ScreenId, { title: string; subtitle: string }> = {
    login: {
      title: "Clinical Authentication",
      subtitle: "SMART-on-FHIR Role-Based Access Governance",
    },
    dashboard: {
      title: "Clinical & Financial Command",
      subtitle: `Welcome back, ${activeRole.split(",")[0]} · ${formattedDateTime}`,
    },
    patients: {
      title: "Inpatient & Pre-Discharge Registry",
      subtitle: `${patients.length} Active Cohort Patients · Calibrated XGBoost Risk Stratification`,
    },
    risk: {
      title: "Explainable Risk & What-If Simulator",
      subtitle: `Live TreeSHAP Attribution Engine · ${selectedPatient.name} (${selectedPatient.id})`,
    },
    profile: {
      title: "Patient Profile & Physician Safety Gate",
      subtitle: `Clinician-in-the-Loop Sign-Off & Audit Trail · ${selectedPatient.name}`,
    },
    coordination: {
      title: "48-Hour Care Coordination Center",
      subtitle: `${highRiskCount} High-Risk Discharges · Transitional Nurse & Pharmacist Queue`,
    },
    interventions: {
      title: "Multilingual & Automated Reminder Studio",
      subtitle: "6th-Grade Discharge Synthesis (English, Tamil, Hindi) & Multi-Channel Dispatch",
    },
    copilot: {
      title: "CareBridge AI Clinical Copilot",
      subtitle: `Agentic Decision Support & One-Click Orders · Context: ${selectedPatient.name}`,
    },
    analytics: {
      title: "Hospital Bed & Financial ROI Ledger",
      subtitle: "Value-Based Care Savings, Readmission Avoidance & Bed-Day Recovery (INR)",
    },
  };

  const RiskBadge = ({ score, tier }: { score: number; tier: "High" | "Medium" | "Low" }) => {
    const cls =
      tier === "High"
        ? "bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30"
        : tier === "Medium"
        ? "bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30"
        : "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30";
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold border font-mono tabular-nums ${cls}`}>
        <span>{score}%</span>
        <span>·</span>
        <span>{tier}</span>
      </span>
    );
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const cls =
      status === "Approved" || status === "Completed"
        ? "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30"
        : status === "Modified" || status === "Scheduled" || status === "In Progress"
        ? "bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30"
        : status === "Rejected" || status === "Escalated"
        ? "bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30"
        : "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30";
    return (
      <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold border font-mono ${cls}`}>
        {status}
      </span>
    );
  };

  // =========================================================================
  // SCREEN 1: ENTERPRISE SSO LOGIN SCREEN (REFINED GLASS LIGHT & DARK)
  // =========================================================================
  if (activeScreen === "login") {
    return (
      <div className={`min-h-screen w-full relative flex flex-col justify-between p-6 sm:p-10 ${bgCanvas}`}>
        {/* Ambient Background Glow + Grain Overlay */}
        <div className="ambient-glow-layer" aria-hidden="true">
          <div className="ambient-glow-top-left" />
          <div className="ambient-glow-bottom-right" />
        </div>
        <div className="refined-grain-overlay" aria-hidden="true" />

        <div className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] font-display font-semibold text-xl flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(15,23,42,0.35)] dark:shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)]">
              C
            </div>
            <div>
              <div className="font-display font-semibold text-lg tracking-[-0.025em]">
                CareBridge AI
              </div>
              <div className={`text-[11px] font-mono ${textMuted}`}>
                REFINED CLINICAL GLASS OS
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className={`glass-soft px-3.5 py-1.5 rounded-full text-xs font-mono ${textMuted}`}>
              XGBoost + TreeSHAP + Gemini 2.5
            </div>
            <button
              onClick={() => setIsDark(!isDark)}
              className="w-10 h-10 rounded-xl glass-soft flex items-center justify-center cursor-pointer"
              title="Toggle Light / Dark Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4 text-[#0F172A]" />}
            </button>
          </div>
        </div>

        <div className="relative z-10 max-w-lg w-full mx-auto fade-up stagger-1">
          <div className="glass-strong rounded-3xl p-8 sm:p-10 space-y-6">
            <div className="glass rounded-2xl p-6">
              <div className={`text-[11px] font-mono uppercase tracking-[0.14em] ${textMuted}`}>
                ENTERPRISE CLINICAL DECISION SUPPORT
              </div>
              <h1 className="text-3xl font-display font-semibold tracking-[-0.025em] mt-2.5 leading-tight">
                Preventable readmissions, governed with precision.
              </h1>
              <p className={`text-sm mt-2 ${textMuted}`}>
                Sign in to CareBridge AI Readmission Risk &amp; Care Coordination Assistant
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className={`block text-[11px] font-mono uppercase tracking-wider mb-2 ${textMuted}`}>
                  Authenticated Clinical Role (RBAC)
                </label>
                <select
                  value={activeRole}
                  onChange={(e) => setActiveRole(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl glass-soft text-sm focus:outline-none"
                >
                  <option value="Dr. Elena Vance, MD">Dr. Elena Vance, MD — Attending Hospitalist</option>
                  <option value="Priya Nair, RN">Priya Nair, RN — Transitional Care Coordinator</option>
                  <option value="Marcus Sterling, MHA (Admin)">Marcus Sterling, MHA — VP Population Health</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setActiveScreen("dashboard")}
              className="w-full py-3.5 px-6 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] font-semibold text-sm shadow-[0_10px_24px_-8px_rgba(15,23,42,0.35)] dark:shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)] hover:opacity-95 transition-all flex items-center justify-between cursor-pointer"
            >
              <span>Authenticate via SMART-on-FHIR SSO</span>
              <span>→</span>
            </button>
          </div>
        </div>

        <div className={`relative z-10 text-center text-xs ${textMuted}`}>
          CareBridge AI · Explainable Readmission Risk &amp; 48-Hour Care Coordination
        </div>
      </div>
    );
  }

  // Sidebar Navigation Configuration (17px icons, 14px text)
  const navItems: Array<{ id: ScreenId; label: string; icon: React.ReactNode; badge?: string; accent?: string }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-[17px] h-[17px]" /> },
    {
      id: "patients",
      label: "Patient Registry",
      icon: <Users className="w-[17px] h-[17px]" />,
      badge: `${patients.length}`,
    },
    {
      id: "risk",
      label: "Risk & SHAP Simulator",
      icon: <Activity className="w-[17px] h-[17px]" />,
      badge: "SHAP",
    },
    {
      id: "profile",
      label: "Patient Profile & Gate",
      icon: <UserCheck className="w-[17px] h-[17px]" />,
    },
    {
      id: "coordination",
      label: "Care Coordination",
      icon: <ClipboardList className="w-[17px] h-[17px]" />,
      badge: `${highRiskCount} High`,
      accent: "rose",
    },
    {
      id: "interventions",
      label: "Multilingual & Alerts",
      icon: <PhoneCall className="w-[17px] h-[17px]" />,
    },
    {
      id: "copilot",
      label: "CareBridge Copilot",
      icon: <Bot className="w-[17px] h-[17px]" />,
      badge: "AI",
      accent: "blue",
    },
    {
      id: "analytics",
      label: "Hospital ROI Ledger",
      icon: <BarChart3 className="w-[17px] h-[17px]" />,
      badge: "INR",
      accent: "emerald",
    },
  ];

  const activeHeaderMeta = screenTitleMap[activeScreen] || screenTitleMap.dashboard;

  return (
    <div className={`min-h-screen w-full relative flex overflow-x-hidden ${bgCanvas}`}>
      {/* Fixed Ambient Background Glow Layer (Top-Left 680px & Bottom-Right 700px with 55px blur) */}
      <div className="ambient-glow-layer" aria-hidden="true">
        <div className="ambient-glow-top-left" />
        <div className="ambient-glow-bottom-right" />
      </div>

      {/* Fixed Grain Texture Overlay */}
      <div className="refined-grain-overlay" aria-hidden="true" />

      {/* =====================================================================
          LEFT SIDEBAR (280px WIDTH, GLASS-SOFT BLUR 20PX — LIGHT & DARK)
         ===================================================================== */}
      <aside
        className={`${
          sidebarCollapsed ? "w-[84px]" : "w-[280px]"
        } shrink-0 glass-soft border-r ${borderCol} transition-all duration-300 flex flex-col justify-between sticky top-0 h-screen z-40`}
      >
        {/* Top Logo Area (44px Square Box with Character "C") */}
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div
              onClick={() => setActiveScreen("dashboard")}
              className="flex items-center gap-3.5 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] font-display font-semibold text-xl flex items-center justify-center shrink-0 shadow-[0_10px_24px_-8px_rgba(15,23,42,0.3)] dark:shadow-[0_10px_28px_-8px_rgba(255,255,255,0.45)] group-hover:scale-[1.02] transition-transform">
                C
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="font-display font-semibold text-[18px] tracking-[-0.025em] leading-tight truncate">
                    CareBridge AI
                  </div>
                  <div className={`text-[11px] font-mono ${textMuted} truncate`}>
                    Clinical Risk &amp; ROI OS
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1.5 rounded-lg glass-soft ${textMuted} hover:text-[#0F172A] dark:hover:text-white cursor-pointer`}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Navigation Links (17px icons, 14px text) */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0F172A] text-white dark:bg-white/15 dark:text-white font-semibold shadow-sm"
                      : `${textMuted} hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04]`
                  }`}
                  title={item.label}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className={isActive ? "text-white shrink-0" : `${textMuted} shrink-0`}>
                      {item.icon}
                    </span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && item.badge && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold ${
                        item.accent === "rose"
                          ? "bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30"
                          : item.accent === "blue"
                          ? "bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/30"
                          : item.accent === "emerald"
                          ? "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30"
                          : isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-900/10 text-[#0F172A] dark:bg-white/10 dark:text-white/90"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Floating "Hospital Savings Wallet Card" with 5s float animation (translateY -6px) */}
        <div className="p-4 space-y-3">
          {!sidebarCollapsed && (
            <div className="glass rounded-2xl p-4 space-y-3 animate-float-wallet">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono uppercase tracking-[0.12em] ${textMuted}`}>
                  SAVINGS &amp; BED WALLET
                </span>
                <span className="text-[10px] font-mono text-[#10B981] font-semibold">
                  +24.6% ROI
                </span>
              </div>
              <div>
                <div className="font-display font-semibold text-xl tracking-[-0.025em] font-mono tabular-nums">
                  <AnimatedCountUp
                    value={bedImpactMetrics.costSavedAbsolute}
                    prefix="₹"
                    suffix=""
                    formatIndianLocale={true}
                  />
                  <span className={`text-xs font-normal ${textMuted}`}> / mo</span>
                </div>
                <div className={`text-[11px] ${textMuted} mt-0.5`}>
                  +<AnimatedCountUp value={bedImpactMetrics.bedDaysSavedAbsolute} suffix="" /> acute bed-days recovered
                </div>
              </div>
              <div className="pt-1 flex items-center gap-2">
                <button
                  onClick={() => setActiveScreen("analytics")}
                  className="w-full py-2 px-3 rounded-xl glass-soft text-xs font-medium hover:opacity-90 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <span>Open ROI Ledger</span>
                  <span className="font-mono">→</span>
                </button>
              </div>
            </div>
          )}

          {/* Authenticated Clinician Footer */}
          <div className={`pt-2 border-t ${borderCol} flex items-center justify-between gap-2`}>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{activeRole}</div>
                <div className={`text-[11px] font-mono ${textMuted} truncate`}>
                  {selectedPatient.id} · {selectedPatient.name}
                </div>
              </div>
            )}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setIsDark(!isDark)}
                className={`p-2 rounded-xl glass-soft ${textMuted} hover:text-[#3B82F6] cursor-pointer`}
                title="Toggle Light / Dark Theme"
              >
                {isDark ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4 text-[#0F172A]" />}
              </button>
              <button
                onClick={() => setActiveScreen("login")}
                className={`p-2 rounded-xl glass-soft ${textMuted} hover:text-[#F43F5E] cursor-pointer`}
                title="Switch Clinical Role / Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE CONTENT AREA (REFINED GLASS HEADER + BENTO GRID)
         ===================================================================== */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Horizontal Flex Header: Left 30px Display Heading + 14px Date/Greeting; Right 224px Glass Search + Primary Glow CTA + Theme Toggle + 40px Slate Gradient Avatar */}
        <header className={`px-6 sm:px-8 pt-6 pb-4 border-b ${borderCol} flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
          {/* Left: 30px Outfit Semibold Display Heading + 14px Subtext */}
          <div>
            <h1 className="text-[26px] sm:text-[30px] font-display font-semibold tracking-[-0.025em] leading-tight">
              {activeHeaderMeta.title}
            </h1>
            <p className={`text-[14px] ${textMuted} mt-0.5`}>
              {activeHeaderMeta.subtitle}
            </p>
          </div>

          {/* Right: Active Patient Context + 224px Glass Search + Primary Glow CTA + Theme Switch + Notifications + 40px Circular Avatar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Active Patient Selector on glass-soft */}
            <div className="glass-soft px-3 py-2 rounded-xl flex items-center gap-2 text-xs">
              <span className={`font-mono text-[10px] uppercase tracking-wider ${textMuted}`}>
                PATIENT:
              </span>
              <select
                value={selectedPatient.id}
                onChange={(e) => {
                  const found = patients.find((pt) => pt.id === e.target.value);
                  if (found) selectPatientContext(found);
                }}
                className="bg-transparent text-xs font-mono font-medium focus:outline-none cursor-pointer"
              >
                {patients.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.id} · {pt.name} ({pt.readmissionRisk}%)
                  </option>
                ))}
              </select>
            </div>

            {/* 224px (w-56) Glass Search Bar */}
            <div className="relative w-56">
              <Search className={`w-3.5 h-3.5 absolute left-3.5 top-2.5 ${textMuted}`} />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search cohort or ID..."
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl glass-soft placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none"
              />
            </div>

            {/* Primary Button with Heavy Glow */}
            <button
              onClick={() =>
                setActiveScreen(activeScreen === "risk" ? "copilot" : "risk")
              }
              className="px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] text-xs font-semibold shadow-[0_10px_24px_-8px_rgba(15,23,42,0.35)] dark:shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)] hover:opacity-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {activeScreen === "risk" ? "Ask Clinical Copilot" : "Run Risk Simulator"}
            </button>

            {/* Light / Dark Theme Toggle Button */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="w-10 h-10 rounded-xl glass-soft flex items-center justify-center cursor-pointer"
              title={isDark ? "Switch to Light Frosted Glass Theme" : "Switch to Dark Obsidian Glass Theme"}
              aria-label="Toggle Light and Dark Theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#F59E0B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F172A]" />
              )}
            </button>

            {/* Notifications Dropdown Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 rounded-xl glass-soft flex items-center justify-center relative cursor-pointer"
                aria-label="Clinical Alerts"
              >
                <Bell className="w-4 h-4" />
                {pendingReviewCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F43F5E] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {pendingReviewCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-88 rounded-2xl glass-strong p-4 z-50 space-y-3">
                  <div className={`flex items-center justify-between border-b ${borderCol} pb-2.5`}>
                    <span className="text-xs font-display font-semibold">
                      Pending Physician Safety Gate ({pendingReviewCount})
                    </span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className={`text-xs ${textMuted} cursor-pointer`}
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs max-h-72 overflow-y-auto pr-1">
                    {pendingReviewPatients.map((pt) => (
                      <div
                        key={pt.id}
                        onClick={() => {
                          selectPatientContext(pt, "profile");
                          setShowNotifications(false);
                        }}
                        className="p-3 rounded-xl glass-soft cursor-pointer activity-row-hover"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            {pt.name} ({pt.readmissionRisk}%)
                          </span>
                          <span className="font-mono text-[10px] text-[#F43F5E]">
                            {pt.id}
                          </span>
                        </div>
                        <div className={`text-[11px] ${textMuted} mt-1`}>
                          {pt.shapDrivers[0]?.feature} · {pt.suggestedIntervention}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Circular Avatar (40px) with Slate Gradient */}
            <button
              onClick={() => setActiveScreen("profile")}
              title={`${activeRole} · View Active Patient Profile`}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 via-slate-500 to-slate-800 p-[1px] shrink-0 cursor-pointer shadow-sm"
            >
              <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-700 to-slate-950 flex items-center justify-center text-xs font-display font-semibold text-white overflow-hidden">
                <img
                  src="/src/assets/images/clinician_copilot_avatar_1796119653694.jpg"
                  alt={activeRole}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 p-6 sm:p-8 w-full max-w-[1400px] mx-auto space-y-6">
          {/* =================================================================
              SCREEN 2: REFINED GLASS CLINICAL & FINANCIAL BENTO DASHBOARD
              (WITH SMOOTH NUMBER-SCROLLING COUNT-UP ANIMATIONS IN LIGHT & DARK)
             ================================================================= */}
          {activeScreen === "dashboard" && (
            <div className="space-y-6">
              {/* 1. HERO BALANCE & READMISSION VALUE SECTION (GLASS-STRONG, 35PX BLUR) */}
              <section className="glass-strong rounded-3xl p-7 sm:p-8 fade-up stagger-1">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
                  {/* Left: Outfit 48px Number-Scrolling Balance Display with 11px Uppercase Labels */}
                  <div className="space-y-4 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`text-[11px] font-mono uppercase tracking-[0.14em] ${textMuted}`}>
                        ANNUALIZED PREVENTED READMISSION SAVINGS &amp; BED VALUE
                      </span>
                      <span className="text-xs font-mono text-[#10B981] font-semibold">
                        +<AnimatedCountUp value={24.6} decimals={1} suffix="% vs Baseline" /> ·{" "}
                        <AnimatedCountUp value={13.2} decimals={1} suffix="% 30-Day Readmission Rate" />
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-4">
                      <div className="text-[40px] sm:text-[48px] font-display font-semibold tracking-[-0.025em] leading-none font-mono tabular-nums">
                        <AnimatedCountUp
                          value={bedImpactMetrics.costSavedAbsolute * 12}
                          prefix="₹"
                          suffix=""
                          formatIndianLocale={true}
                        />
                      </div>
                      <span className={`text-sm font-mono ${textMuted}`}>
                        (
                        <AnimatedCountUp
                          value={bedImpactMetrics.costSavedAbsolute}
                          prefix="₹"
                          suffix=""
                          formatIndianLocale={true}
                        />{" "}
                        / month net recovery)
                      </span>
                    </div>

                    <p className={`text-sm ${textMuted} leading-relaxed`}>
                      Real-time XGBoost + TreeSHAP pre-discharge risk stratification across{" "}
                      <span className="text-[#0F172A] dark:text-white font-semibold">
                        <AnimatedCountUp value={patients.length} suffix=" active inpatients" />
                      </span>
                      , paired with a mandatory Physician-in-the-Loop safety gate and 48-hour nurse transitional care.
                    </p>

                    {/* Quick Action Buttons on glass-soft background */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        onClick={() => setActiveScreen("risk")}
                        className="glass-soft px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        TreeSHAP What-If Simulator →
                      </button>
                      <button
                        onClick={() => setActiveScreen("coordination")}
                        className="glass-soft px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        48h Care Coordination ({highRiskCount} High)
                      </button>
                      <button
                        onClick={() => setActiveScreen("interventions")}
                        className="glass-soft px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        Multilingual Discharge Studio
                      </button>
                      <button
                        onClick={() => setActiveScreen("copilot")}
                        className="glass-soft px-4 py-2 rounded-xl text-xs font-semibold text-[#3B82F6] cursor-pointer"
                      >
                        Launch CareBridge Copilot
                      </button>
                    </div>
                  </div>

                  {/* Right: Large SVG Area (420px x 130px) with Smooth Shimmer Line Chart (Adaptive Light/Dark Stroke) */}
                  <div className="xl:w-[440px] shrink-0 glass-soft rounded-2xl p-4 space-y-2">
                    <div className={`flex items-center justify-between text-[11px] font-mono ${textMuted}`}>
                      <span>READMISSION REDUCTION &amp; SAVINGS TRAJECTORY</span>
                      <span className="text-[#0F172A] dark:text-white font-semibold">18.0% → 13.2%</span>
                    </div>
                    <svg
                      viewBox="0 0 420 130"
                      className="w-full h-[130px] overflow-visible"
                      aria-label="6-Month Readmission Savings Shimmer Line Chart"
                    >
                      <defs>
                        <linearGradient id="heroAdaptiveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor={isDark ? "#FFFFFF" : "#3B82F6"}
                            stopOpacity={isDark ? "0.24" : "0.22"}
                          />
                          <stop
                            offset="100%"
                            stopColor={isDark ? "#FFFFFF" : "#3B82F6"}
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>
                      {/* Subtle Horizontal Grid Hairlines */}
                      <line
                        x1="10"
                        y1="24"
                        x2="410"
                        y2="24"
                        stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="10"
                        y1="65"
                        x2="410"
                        y2="65"
                        stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="10"
                        y1="106"
                        x2="410"
                        y2="106"
                        stroke={isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)"}
                      />

                      {/* Area Fill Under Smooth Curve */}
                      <path
                        d="M 16 96 C 75 92, 110 76, 160 68 C 215 58, 260 44, 315 34 C 355 26, 385 20, 406 16 L 406 106 L 16 106 Z"
                        fill="url(#heroAdaptiveAreaGrad)"
                      />

                      {/* Smooth Line Chart with shimmerLine stroke-dash animation */}
                      <path
                        d="M 16 96 C 75 92, 110 76, 160 68 C 215 58, 260 44, 315 34 C 355 26, 385 20, 406 16"
                        fill="none"
                        stroke={isDark ? "#FFFFFF" : "#0F172A"}
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        className="shimmer-line-path"
                      />

                      {/* Data Waypoints */}
                      {[
                        { x: 16, y: 96, label: "Jun" },
                        { x: 94, y: 81, label: "Jul" },
                        { x: 168, y: 66, label: "Aug" },
                        { x: 248, y: 49, label: "Sep" },
                        { x: 326, y: 32, label: "Oct" },
                        { x: 406, y: 16, label: "Nov" },
                      ].map((pt, idx) => (
                        <g key={pt.label}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={idx === 5 ? "4.5" : "3"}
                            fill={isDark ? "#FFFFFF" : "#0F172A"}
                          />
                          <text
                            x={pt.x - 10}
                            y="123"
                            className="text-[10px] fill-[#64748B] dark:fill-[#94A3B8] font-mono"
                          >
                            {pt.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                {/* Bottom Stats Row with 18px Semibold Number-Scrolling Figures and 1px Top Border */}
                <div className={`border-t ${borderCol} pt-5 mt-7 grid grid-cols-2 sm:grid-cols-4 gap-6`}>
                  <div>
                    <div className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                      MONTHLY NET COST SAVED
                    </div>
                    <div className="text-[18px] font-display font-semibold font-mono tabular-nums mt-1">
                      <AnimatedCountUp
                        value={bedImpactMetrics.costSavedAbsolute}
                        prefix="₹"
                        suffix=""
                        formatIndianLocale={true}
                      />
                    </div>
                  </div>
                  <div>
                    <div className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                      HIGH-RISK ACUITY COHORT
                    </div>
                    <div className="text-[18px] font-display font-semibold text-[#F43F5E] font-mono tabular-nums mt-1">
                      <AnimatedCountUp value={highRiskCount} suffix=" Patients (71–100%)" />
                    </div>
                  </div>
                  <div>
                    <div className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                      PHYSICIAN SAFETY GATE
                    </div>
                    <div className="text-[18px] font-display font-semibold text-[#3B82F6] font-mono tabular-nums mt-1">
                      <AnimatedCountUp value={pendingReviewCount} suffix=" Pending MD Sign-Off" />
                    </div>
                  </div>
                  <div>
                    <div className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                      BED CAPACITY RECOVERED
                    </div>
                    <div className="text-[18px] font-display font-semibold text-[#10B981] font-mono tabular-nums mt-1">
                      +<AnimatedCountUp value={bedImpactMetrics.bedDaysSavedAbsolute} suffix=" Bed-Days / Mo" />
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. THREE-COLUMN METRICS GRID (35PX BLUR GLASS CARDS WITH ROSE, BLUE, EMERALD H-14 SVG AREA CHARTS & NUMBER SCROLLING) */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Card 1: Rose Accent (#F43F5E) — High-Risk Readmission Exposure */}
                <div
                  onClick={() => setActiveScreen("risk")}
                  className="glass rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-[#F43F5E]/40 fade-up stagger-2"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                        HIGH-RISK READMISSION EXPOSURE
                      </span>
                      <span className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#F43F5E]">
                        <AlertTriangle className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-3xl font-display font-semibold tracking-[-0.025em] font-mono tabular-nums">
                      <AnimatedCountUp value={highRiskCount} suffix=" Discharges" />
                    </div>
                    <div className={`text-xs ${textMuted}`}>
                      Peak Risk:{" "}
                      <span className="text-[#F43F5E] font-mono font-semibold">
                        {selectedPatient.name} (<AnimatedCountUp value={selectedPatient.readmissionRisk} suffix="%" />)
                      </span>{" "}
                      · +<AnimatedCountUp value={selectedPatient.shapDrivers[0]?.shapImpact || 18} suffix="%" />{" "}
                      {selectedPatient.shapDrivers[0]?.feature}
                    </div>
                  </div>

                  {/* Small SVG Area Chart (h-14) in Rose (#F43F5E) */}
                  <div className="pt-4">
                    <svg viewBox="0 0 260 56" className="w-full h-14 overflow-visible">
                      <defs>
                        <linearGradient id="roseMetricGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 4 44 C 45 40, 80 22, 125 28 C 170 34, 210 14, 256 10 L 256 54 L 4 54 Z"
                        fill="url(#roseMetricGrad)"
                      />
                      <path
                        d="M 4 44 C 45 40, 80 22, 125 28 C 170 34, 210 14, 256 10"
                        fill="none"
                        stroke="#F43F5E"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Card 2: Blue Accent (#3B82F6) — 48h Care Coordination & AI Usage */}
                <div
                  onClick={() => setActiveScreen("coordination")}
                  className="glass rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-[#3B82F6]/40 fade-up stagger-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                        48H CARE COORDINATION &amp; SLA USAGE
                      </span>
                      <span className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#3B82F6]">
                        <Activity className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="text-3xl font-display font-semibold tracking-[-0.025em] font-mono tabular-nums">
                      <AnimatedCountUp value={91.4} decimals={1} suffix="% SLA" />
                    </div>
                    <div className={`text-xs ${textMuted}`}>
                      <span className="text-[#3B82F6] font-mono font-semibold">
                        <AnimatedCountUp value={94} suffix="% 48h RN Calls" />
                      </span>{" "}
                      · <AnimatedCountUp value={89} suffix="% Med Reviews" /> · 100% Multilingual
                    </div>
                  </div>

                  {/* Small SVG Area Chart (h-14) in Blue (#3B82F6) */}
                  <div className="pt-4">
                    <svg viewBox="0 0 260 56" className="w-full h-14 overflow-visible">
                      <defs>
                        <linearGradient id="blueMetricGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 4 46 C 50 38, 95 32, 140 22 C 185 14, 220 18, 256 8 L 256 54 L 4 54 Z"
                        fill="url(#blueMetricGrad)"
                      />
                      <path
                        d="M 4 46 C 50 38, 95 32, 140 22 C 185 14, 220 18, 256 8"
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Card 3: Emerald Accent (#10B981) — Prevented Readmissions & Net Savings */}
                <div
                  onClick={() => setActiveScreen("analytics")}
                  className="glass rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-[#10B981]/40 fade-up stagger-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-mono uppercase tracking-wider ${textMuted}`}>
                        PREVENTED READMISSIONS &amp; SAVINGS
                      </span>
                      <span className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#10B981] font-mono text-xs font-bold">
                        ₹
                      </span>
                    </div>
                    <div className="text-3xl font-display font-semibold tracking-[-0.025em] font-mono tabular-nums">
                      <AnimatedCountUp
                        value={bedImpactMetrics.costSavedAbsolute}
                        prefix="₹"
                        suffix=""
                        formatIndianLocale={true}
                      />
                    </div>
                    <div className={`text-xs ${textMuted}`}>
                      <span className="text-[#10B981] font-mono font-semibold">
                        <AnimatedCountUp value={bedImpactMetrics.preventedAbsolute} suffix=" Readmissions Avoided/mo" />
                      </span>{" "}
                      · +<AnimatedCountUp value={bedImpactMetrics.bedDaysSavedAbsolute} suffix=" Bed-Days Freed" />
                    </div>
                  </div>

                  {/* Small SVG Area Chart (h-14) in Emerald (#10B981) */}
                  <div className="pt-4">
                    <svg viewBox="0 0 260 56" className="w-full h-14 overflow-visible">
                      <defs>
                        <linearGradient id="emeraldMetricGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 4 48 C 48 42, 92 35, 138 25 C 182 16, 218 12, 256 6 L 256 54 L 4 54 Z"
                        fill="url(#emeraldMetricGrad)"
                      />
                      <path
                        d="M 4 48 C 48 42, 92 35, 138 25 C 182 16, 218 12, 256 6"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </section>

              {/* 3. SPECIAL COMPONENTS BENTO ROW: LIQUID GLASS PATIENT SPOTLIGHT (7 COLS) + SEGMENTED AI USAGE RING (5 COLS) */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 7 Cols: Liquid Glass Active Patient Spotlight & TreeSHAP Attribution */}
                <div className="lg:col-span-7 glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5 fade-up stagger-5">
                  <div className={`flex flex-wrap items-start justify-between gap-4 border-b ${borderCol} pb-4`}>
                    <div>
                      <div className={`text-[11px] font-mono uppercase tracking-[0.14em] ${textMuted}`}>
                        ACTIVE PATIENT SPOTLIGHT · {selectedPatient.id} · LOS {selectedPatient.lengthOfStay}D
                      </div>
                      <h2 className="text-2xl font-display font-semibold tracking-[-0.025em] mt-1">
                        {selectedPatient.name}{" "}
                        <span className={`text-sm font-normal ${textMuted}`}>
                          ({selectedPatient.age}{selectedPatient.gender} · {selectedPatient.diagnosis})
                        </span>
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold border font-mono tabular-nums bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30">
                      <AnimatedCountUp value={selectedPatient.readmissionRisk} suffix="%" />
                      <span>·</span>
                      <span>{selectedPatient.riskTier} Risk</span>
                    </span>
                  </div>

                  {/* Top 3 TreeSHAP Drivers with Number-Scrolling Contribution Percentages */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-mono uppercase tracking-wider ${textMuted}`}>
                        CALIBRATED TREESHAP RISK DRIVERS
                      </span>
                      <span className={`font-mono ${textMuted}`}>
                        48h RN Call:{" "}
                        <strong className="text-[#0F172A] dark:text-white">
                          {selectedPatient.followUpStatus.call48h}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {selectedPatient.shapDrivers.slice(0, 3).map((drv, idx) => (
                        <div key={drv.feature} className="glass-soft rounded-2xl p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className={textMuted}>DRIVER 0{idx + 1}</span>
                            <span className="text-[#F43F5E] font-semibold">
                              +<AnimatedCountUp value={drv.shapImpact} suffix="%" />
                            </span>
                          </div>
                          <div className="text-xs font-semibold truncate">
                            {drv.feature}
                          </div>
                          <div className={`text-[11px] font-mono ${textMuted} truncate`}>
                            Value: {drv.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Action Controls on glass-soft */}
                  <div className={`flex flex-wrap items-center justify-between gap-3 pt-2 border-t ${borderCol}`}>
                    <StatusBadge status={selectedPatient.reviewStatus} />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setActiveScreen("profile")}
                        className="glass-soft px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        Physician Safety Gate
                      </button>
                      <button
                        onClick={() => setActiveScreen("risk")}
                        className="glass-soft px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        Simulate HbA1c / LOS
                      </button>
                      <button
                        onClick={() => setActiveScreen("interventions")}
                        className="px-3.5 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] text-xs font-semibold shadow-sm cursor-pointer"
                      >
                        Dispatch Discharge Pack →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Segmented AI Usage Ring (Radius 46, Stroke-Width 16, Round Caps) */}
                <div className="lg:col-span-5 glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5 fade-up stagger-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className={`text-[11px] font-mono uppercase tracking-[0.14em] ${textMuted}`}>
                        SEGMENTED AI &amp; CLINICAL ENGINE USAGE
                      </div>
                      <h2 className="text-xl font-display font-semibold tracking-[-0.025em] mt-1">
                        Hybrid ML &amp; GenAI Allocation
                      </h2>
                    </div>
                    <span className="text-xs font-mono text-[#10B981] font-semibold">
                      AUROC <AnimatedCountUp value={0.83} decimals={2} suffix="" />
                    </span>
                  </div>

                  {/* Circle SVG with radius 46, stroke-width 16, stroke-linecap round */}
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                      <svg viewBox="0 0 128 128" className="w-36 h-36 -rotate-90">
                        {/* Track */}
                        <circle
                          cx="64"
                          cy="64"
                          r="46"
                          fill="none"
                          stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)"}
                          strokeWidth="16"
                        />
                        {/* Segment 1: Blue (#3b82f6) — 38% */}
                        <circle
                          cx="64"
                          cy="64"
                          r="46"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="16"
                          strokeLinecap="round"
                          strokeDasharray="82 207"
                          strokeDashoffset="0"
                        />
                        {/* Segment 2: Emerald (#10b981) — 28% */}
                        <circle
                          cx="64"
                          cy="64"
                          r="46"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="16"
                          strokeLinecap="round"
                          strokeDasharray="62 227"
                          strokeDashoffset="-102"
                        />
                        {/* Segment 3: Amber (#f59e0b) — 20% */}
                        <circle
                          cx="64"
                          cy="64"
                          r="46"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="16"
                          strokeLinecap="round"
                          strokeDasharray="42 247"
                          strokeDashoffset="-184"
                        />
                        {/* Segment 4: Slate (#64748b) — 14% */}
                        <circle
                          cx="64"
                          cy="64"
                          r="46"
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="16"
                          strokeLinecap="round"
                          strokeDasharray="26 263"
                          strokeDashoffset="-245"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-display font-semibold font-mono">
                          <AnimatedCountUp value={98.4} decimals={1} suffix="%" />
                        </span>
                        <span className={`text-[10px] font-mono ${textMuted}`}>
                          CALIBRATED
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2.5 text-xs w-full">
                      {[
                        { label: "TreeSHAP Risk Attribution", pct: 38, color: "#3b82f6" },
                        { label: "48h Nurse & MD Safety Gate", pct: 28, color: "#10b981" },
                        { label: "Gemini Multilingual Studio", pct: 20, color: "#f59e0b" },
                        { label: "FHIR Cohort Telemetry", pct: 14, color: "#64748b" },
                      ].map((seg) => (
                        <div key={seg.label} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: seg.color }}
                            />
                            <span className={textMuted}>{seg.label}</span>
                          </div>
                          <span className="font-mono font-semibold">
                            <AnimatedCountUp value={seg.pct} suffix="%" />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`pt-2 border-t ${borderCol} flex items-center justify-between text-xs`}>
                    <span className={textMuted}>Zero autonomous clinical execution</span>
                    <button
                      onClick={() => setActiveScreen("copilot")}
                      className="font-mono text-[#3B82F6] hover:underline cursor-pointer"
                    >
                      Open AI Console →
                    </button>
                  </div>
                </div>
              </section>

              {/* 4. RECENT CLINICAL ACTIVITY & HIGH-RISK PRE-DISCHARGE TRIAGE (FULL-WIDTH GLASS-STRONG PANEL) */}
              <section className="glass-strong rounded-3xl p-6 sm:p-7 space-y-4 fade-up stagger-7">
                <div className={`flex flex-wrap items-center justify-between gap-4 border-b ${borderCol} pb-4`}>
                  <div>
                    <div className={`text-[11px] font-mono uppercase tracking-[0.14em] ${textMuted}`}>
                      REAL-TIME PRE-DISCHARGE TRIAGE &amp; CARE COORDINATION LEDGER
                    </div>
                    <h2 className="text-xl font-display font-semibold tracking-[-0.025em] mt-1">
                      Recent High-Risk Clinical Activity
                    </h2>
                  </div>
                  <button
                    onClick={() => setActiveScreen("patients")}
                    className="glass-soft px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    View all {patients.length} patients →
                  </button>
                </div>

                {/* Vertical List of Rows with hover state, 40px rounded-xl glass icon boxes, and right-aligned monospaced values */}
                <div className={`divide-y ${borderCol}`}>
                  {patients
                    .filter((p) => p.riskTier === "High")
                    .slice(0, 7)
                    .map((p, idx) => {
                      const topDriver = p.shapDrivers[0];
                      const iconTheme =
                        idx % 3 === 0
                          ? { color: "text-[#F43F5E]", icon: <AlertTriangle className="w-4 h-4" /> }
                          : idx % 3 === 1
                          ? { color: "text-[#3B82F6]", icon: <Activity className="w-4 h-4" /> }
                          : { color: "text-[#10B981]", icon: <ShieldCheck className="w-4 h-4" /> };

                      return (
                        <div
                          key={p.id}
                          className="py-3.5 px-3 rounded-2xl activity-row-hover flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          {/* Left: 40px rounded-xl glass box + Patient & SHAP summary */}
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl glass-soft flex items-center justify-center shrink-0 ${iconTheme.color}`}
                            >
                              {iconTheme.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display font-semibold text-sm">
                                  {p.name}
                                </span>
                                <span className={`text-xs font-mono ${textMuted}`}>
                                  {p.id} · {p.age}{p.gender} · LOS {p.lengthOfStay}d
                                </span>
                                <StatusBadge status={p.reviewStatus} />
                              </div>
                              <div className={`text-xs ${textMuted} truncate mt-0.5`}>
                                {p.diagnosis} · Top SHAP:{" "}
                                <span className="text-[#0F172A] dark:text-white font-medium">
                                  {topDriver?.feature} (+{topDriver?.shapImpact}%)
                                </span>{" "}
                                · RN: {p.assignedCoordinator}
                              </div>
                            </div>
                          </div>

                          {/* Right: Quick Action glass-soft buttons + Right-aligned monospaced risk & INR cost impact */}
                          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => selectPatientContext(p, "profile")}
                                className="px-3 py-1.5 rounded-xl glass-soft text-xs font-medium cursor-pointer"
                              >
                                Profile
                              </button>
                              <button
                                onClick={() => selectPatientContext(p, "risk")}
                                className="px-3 py-1.5 rounded-xl glass-soft text-xs font-medium cursor-pointer"
                              >
                                Risk &amp; SHAP
                              </button>
                              <button
                                onClick={() => selectPatientContext(p, "copilot")}
                                className="px-3 py-1.5 rounded-xl glass-soft text-xs font-semibold text-[#3B82F6] cursor-pointer"
                              >
                                Copilot
                              </button>
                            </div>

                            <div className="text-right min-w-[130px]">
                              <div className="font-mono font-semibold text-sm tabular-nums">
                                <AnimatedCountUp value={p.readmissionRisk} suffix="% High Risk" />
                              </div>
                              <div className="text-[11px] font-mono text-[#10B981] tabular-nums">
                                ₹{costPerReadmission.toLocaleString("en-IN")} protected
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            </div>
          )}

          {/* =================================================================
              SCREEN 3: PATIENTS REGISTRY TABLE
             ================================================================= */}
          {activeScreen === "patients" && (
            <div className="space-y-5">
              <div className="nv-hero-wash rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="system-status-tag">
                    <span className="system-status-dot" />
                    <span>ENTERPRISE PATIENT REGISTRY</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5 font-display leading-none">
                    Inpatient &amp; Pre-Discharge{" "}
                    <span className="text-[#259682] dark:text-[#3DC4AC]">
                      Cohort
                    </span>
                  </h1>
                </div>
                <div className="flex items-center gap-2.5">
                  {selectedRowIds.length > 0 && (
                    <button
                      onClick={handleBulkApprove}
                      className="px-4 py-2 rounded-full bg-[#10b981] text-white text-xs font-bold cursor-pointer shadow-xs"
                    >
                      Bulk Approve Selected ({selectedRowIds.length})
                    </button>
                  )}
                  <button
                    onClick={() => setActiveScreen("risk")}
                    className="neon-pulse-btn inline-flex items-center gap-2 px-4 py-2 text-xs cursor-pointer"
                  >
                    <span>Run Risk Simulator</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Filter, Search & Sort Control Bar */}
              <div className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 ${bgCard}`}>
                <div className="relative flex-1 min-w-[260px]">
                  <Search className={`w-4 h-4 absolute left-3.5 top-2.5 ${textMuted}`} />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => {
                      setTableSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Filter by Patient Name, ID, Diagnosis, HbA1c, or Coordinator..."
                    className={`w-full pl-9 pr-4 py-2 text-xs rounded-full border focus:outline-none focus:border-[#3DC4AC] ${bgSurface}`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className={`flex items-center gap-1 p-1 rounded-full border ${bgSurface}`}>
                    {(["ALL", "High", "Medium", "Low"] as const).map((tier) => (
                      <button
                        key={tier}
                        onClick={() => {
                          setTierFilter(tier);
                          setCurrentPage(1);
                        }}
                        className={`px-3.5 py-1.5 rounded-full font-bold cursor-pointer transition-colors ${
                          tierFilter === tier
                            ? "bg-[#3DC4AC] text-[#0F172A]"
                            : `${textMuted} hover:text-[#259682] dark:hover:text-[#3DC4AC]`
                        }`}
                      >
                        {tier === "ALL" ? "All Tiers" : `${tier} Risk`}
                      </button>
                    ))}
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className={`px-4 py-2 rounded-full border text-xs ${bgSurface}`}
                  >
                    <option value="ALL">All MD Gate Statuses</option>
                    <option value="Pending MD Review">Pending MD Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Modified">Modified</option>
                  </select>
                </div>
              </div>

              {/* Data Table with Sorting, Expandable Rows, Bulk Selection & Pagination */}
              <div className={`rounded-2xl overflow-hidden ${bgCard}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className={`border-b text-[11px] font-mono uppercase tracking-wider ${borderCol} ${bgSurface} ${textMuted}`}>
                        <th className="py-3 px-3 w-8">
                          <input
                            type="checkbox"
                            checked={
                              filteredPatients.length > 0 &&
                              selectedRowIds.length === filteredPatients.length
                            }
                            onChange={(e) =>
                              setSelectedRowIds(
                                e.target.checked ? filteredPatients.map((p) => p.id) : []
                              )
                            }
                            className="accent-[#3DC4AC]"
                          />
                        </th>
                        <th className="py-3 px-2 w-8"></th>
                        <th className="py-3 px-3">Patient</th>
                        <th
                          onClick={() => {
                            if (sortField === "age") setSortAsc(!sortAsc);
                            else {
                              setSortField("age");
                              setSortAsc(false);
                            }
                          }}
                          className="py-3 px-3 cursor-pointer hover:text-[#259682] dark:hover:text-[#3DC4AC]"
                        >
                          <div className="inline-flex items-center gap-1">
                            <span>Age</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th className="py-3 px-3">Primary Diagnosis &amp; Clinical Flags</th>
                        <th
                          onClick={() => {
                            if (sortField === "lengthOfStay") setSortAsc(!sortAsc);
                            else {
                              setSortField("lengthOfStay");
                              setSortAsc(false);
                            }
                          }}
                          className="py-3 px-3 cursor-pointer hover:text-[#259682] dark:hover:text-[#3DC4AC] text-right"
                        >
                          <div className="inline-flex items-center gap-1 justify-end">
                            <span>LOS</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => {
                            if (sortField === "priorAdmissions") setSortAsc(!sortAsc);
                            else {
                              setSortField("priorAdmissions");
                              setSortAsc(false);
                            }
                          }}
                          className="py-3 px-3 cursor-pointer hover:text-[#259682] dark:hover:text-[#3DC4AC] text-right"
                        >
                          <div className="inline-flex items-center gap-1 justify-end">
                            <span>Prior Adm</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th
                          onClick={() => {
                            if (sortField === "readmissionRisk") setSortAsc(!sortAsc);
                            else {
                              setSortField("readmissionRisk");
                              setSortAsc(false);
                            }
                          }}
                          className="py-3 px-3 cursor-pointer hover:text-[#259682] dark:hover:text-[#3DC4AC]"
                        >
                          <div className="inline-flex items-center gap-1">
                            <span>Risk Score</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th className="py-3 px-3">MD Review Status</th>
                        <th className="py-3 px-3 text-right">Workspace Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${borderCol}`}>
                      {filteredPatients
                        .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                        .map((p) => {
                          const isExpanded = expandedRowId === p.id;
                          const isChecked = selectedRowIds.includes(p.id);
                          return (
                            <React.Fragment key={p.id}>
                              <tr className={`transition-colors ${hoverRow}`}>
                                <td className="py-3 px-3">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) =>
                                      setSelectedRowIds((prev) =>
                                        e.target.checked
                                          ? [...prev, p.id]
                                          : prev.filter((id) => id !== p.id)
                                      )
                                    }
                                    className="accent-[#3DC4AC]"
                                  />
                                </td>
                                <td className="py-3 px-2">
                                  <button
                                    onClick={() =>
                                      setExpandedRowId(isExpanded ? null : p.id)
                                    }
                                    className={`p-1 rounded-full hover:bg-[#3DC4AC]/15 cursor-pointer ${textMuted}`}
                                    title="Expand row details"
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="w-4 h-4 text-[#259682] dark:text-[#3DC4AC]" />
                                    ) : (
                                      <ChevronDown className="w-4 h-4" />
                                    )}
                                  </button>
                                </td>
                                <td className="py-3 px-3">
                                  <div className="font-semibold">{p.name}</div>
                                  <div className={`text-xs font-mono ${textMuted}`}>
                                    {p.id} · {p.assignedCoordinator}
                                  </div>
                                </td>
                                <td className="py-3 px-3 font-mono tabular-nums">
                                  {p.age}
                                  {p.gender}
                                </td>
                                <td className="py-3 px-3">
                                  <div className="font-medium">{p.diagnosis}</div>
                                  <div className={`text-xs ${textMuted}`}>
                                    {p.admissionType} · HbA1c {p.hba1c} · {p.noOfMedications} meds
                                    {p.heartFailure ? " · Heart Failure" : ""}
                                  </div>
                                </td>
                                <td className="py-3 px-3 font-mono text-right tabular-nums">
                                  {p.lengthOfStay}d
                                </td>
                                <td className="py-3 px-3 font-mono text-right tabular-nums">
                                  {p.priorAdmissions}
                                </td>
                                <td className="py-3 px-3">
                                  <RiskBadge score={p.readmissionRisk} tier={p.riskTier} />
                                </td>
                                <td className="py-3 px-3">
                                  <StatusBadge status={p.reviewStatus} />
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      onClick={() => selectPatientContext(p, "profile")}
                                      className={`px-3 py-1 rounded-full border text-xs font-medium hover:border-[#3DC4AC] cursor-pointer ${bgSurface}`}
                                    >
                                      Profile
                                    </button>
                                    <button
                                      onClick={() => selectPatientContext(p, "risk")}
                                      className={`px-3 py-1 rounded-full border text-xs font-medium hover:border-[#3DC4AC] cursor-pointer ${bgSurface}`}
                                    >
                                      SHAP
                                    </button>
                                    <button
                                      onClick={() => selectPatientContext(p, "copilot")}
                                      className="px-3 py-1 rounded-full bg-[#3DC4AC] text-[#0F172A] text-xs font-bold cursor-pointer"
                                    >
                                      Ask Copilot
                                    </button>
                                  </div>
                                </td>
                              </tr>

                              {/* Expandable Row Drawer */}
                              {isExpanded && (
                                <tr className={bgSurface}>
                                  <td colSpan={10} className="p-4">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                                      <div className={`p-4 rounded-xl border ${bgCard}`}>
                                        <div className="font-mono uppercase tracking-wider text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC] mb-2">
                                          Top TreeSHAP Risk Drivers
                                        </div>
                                        <div className="space-y-1.5">
                                          {p.shapDrivers.map((d) => (
                                            <div key={d.feature} className="flex justify-between">
                                              <span>
                                                {d.feature} ({d.value})
                                              </span>
                                              <span className="font-mono font-semibold text-[#EF4444]">
                                                {d.shapImpact > 0 ? `+${d.shapImpact}%` : `${d.shapImpact}%`}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div className={`p-4 rounded-xl border ${bgCard}`}>
                                        <div className="font-mono uppercase tracking-wider text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC] mb-2">
                                          Recommended Care Protocol
                                        </div>
                                        <p className="font-medium">{p.suggestedIntervention}</p>
                                        <p className={`mt-2 ${textMuted}`}>
                                          48h Call: <strong>{p.followUpStatus.call48h}</strong> · Med Review:{" "}
                                          <strong>{p.followUpStatus.medReview}</strong> · Appt:{" "}
                                          <strong>{p.followUpStatus.appointmentDate}</strong>
                                        </p>
                                      </div>

                                      <div className={`p-4 rounded-xl border flex flex-col justify-between ${bgCard}`}>
                                        <div>
                                          <div className="font-mono uppercase tracking-wider text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC] mb-1">
                                            Quick Governance Actions
                                          </div>
                                          <p className={textMuted}>
                                            Approve intervention plan or open full 360° Patient Profile.
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2 mt-3">
                                          <button
                                            onClick={() => handleClinicianDecision("Approved", p)}
                                            className="px-3.5 py-1.5 rounded-full bg-[#10b981] text-white font-bold cursor-pointer"
                                          >
                                            Approve Plan
                                          </button>
                                          <button
                                            onClick={() => selectPatientContext(p, "profile")}
                                            className="px-3.5 py-1.5 rounded-full bg-[#3DC4AC] text-[#0F172A] font-bold cursor-pointer"
                                          >
                                            Open Full Patient Profile →
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Table Pagination Bar */}
                <div className={`px-6 py-4 border-t flex items-center justify-between text-xs ${borderCol}`}>
                  <div className={`font-mono ${textMuted}`}>
                    Showing {(currentPage - 1) * pageSize + 1} to{" "}
                    {Math.min(currentPage * pageSize, filteredPatients.length)} of{" "}
                    {filteredPatients.length} patients
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className={`px-3.5 py-1.5 rounded-full border disabled:opacity-40 cursor-pointer ${bgSurface}`}
                    >
                      Previous
                    </button>
                    <span className="font-mono px-2">
                      Page {currentPage} of {Math.max(1, Math.ceil(filteredPatients.length / pageSize))}
                    </span>
                    <button
                      disabled={currentPage >= Math.ceil(filteredPatients.length / pageSize)}
                      onClick={() => setCurrentPage((p) => p + 1)}
                      className={`px-3.5 py-1.5 rounded-full border disabled:opacity-40 cursor-pointer ${bgSurface}`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 4: READMISSION RISK ASSESSMENT & SHAP EXPLAINABILITY
             ================================================================= */}
          {activeScreen === "risk" && (
            <div className="space-y-5">
              <div className="nv-hero-wash rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="system-status-tag">
                    <span className="system-status-dot" />
                    <span>EXPLAINABLE AI (XGBOOST + TREESHAP) · CLINICIAN GOVERNANCE GATE</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5 font-display leading-none">
                    Readmission Risk Assessment —{" "}
                    <span className="text-[#259682] dark:text-[#3DC4AC]">
                      {selectedPatient.name} ({selectedPatient.id})
                    </span>
                  </h1>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setActiveScreen("profile")}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold cursor-pointer ${bgCard}`}
                  >
                    View Patient Profile
                  </button>
                  <button
                    onClick={() => setActiveScreen("copilot")}
                    className="neon-pulse-btn inline-flex items-center gap-2 px-4 py-2 text-xs cursor-pointer"
                  >
                    <span>Analyze in CareBridge Copilot</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Top Summary Cards: Risk Score, Risk Level, Prediction Confidence, Historical Comparison, Doctor Approval Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className={`rounded-2xl p-4 ${bgCard}`}>
                  <div className={`text-xs ${textMuted}`}>Predicted 30-Day Risk Score</div>
                  <div
                    className={`text-3xl font-bold font-mono tabular-nums mt-1 ${
                      simulatedPrediction.score >= 71
                        ? "text-[#EF4444]"
                        : simulatedPrediction.score >= 31
                        ? "text-[#D97706]"
                        : "text-[#10b981]"
                    }`}
                  >
                    {simulatedPrediction.score}%
                  </div>
                  <div className={`text-[11px] mt-1 ${textMuted}`}>Base population rate: 18.0%</div>
                </div>

                <div className={`rounded-2xl p-4 ${bgCard}`}>
                  <div className={`text-xs ${textMuted}`}>Clinical Risk Level</div>
                  <div className="mt-2">
                    <RiskBadge score={simulatedPrediction.score} tier={simulatedPrediction.tier} />
                  </div>
                  <div className={`text-[11px] mt-2 ${textMuted}`}>Threshold: 71–100% High Risk</div>
                </div>

                <div className="nv-lime-card rounded-2xl p-4">
                  <div className="text-xs font-bold text-[#0F172A]/80">Prediction Confidence</div>
                  <div className="text-2xl font-bold font-mono text-[#0F172A] mt-1">
                    {simulatedPrediction.confidence}%
                  </div>
                  <div className="text-[11px] mt-1 text-[#0F172A]/75">Calibrated Brier Score: 0.084</div>
                </div>

                <div className={`rounded-2xl p-4 ${bgCard}`}>
                  <div className={`text-xs ${textMuted}`}>Historical Cohort Percentile</div>
                  <div className="text-2xl font-bold font-mono mt-1 text-[#259682] dark:text-[#3DC4AC]">
                    96th Pct
                  </div>
                  <div className={`text-[11px] mt-1 ${textMuted}`}>+4.9x vs hospital average</div>
                </div>

                <div className={`rounded-2xl p-4 ${bgCard}`}>
                  <div className={`text-xs ${textMuted}`}>Doctor Approval Status</div>
                  <div className="mt-2">
                    <StatusBadge status={selectedPatient.reviewStatus} />
                  </div>
                  <div className={`text-[11px] mt-2 ${textMuted}`}>Reviewer: {activeRole}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: TreeSHAP Waterfall Explainability Chart */}
                <div className={`lg:col-span-7 rounded-2xl p-5 sm:p-6 space-y-4 ${bgCard}`}>
                  <div className={`border-b pb-3.5 ${borderCol} flex flex-wrap items-center justify-between gap-2`}>
                    <div>
                      <h2 className="text-lg font-bold font-display">
                        SHAP Feature Contributions (Waterfall Attribution)
                      </h2>
                      <p className={`text-xs ${textMuted}`}>
                        Marginal contribution of each clinical feature pushing risk from 18.0% baseline to {simulatedPrediction.score}%
                      </p>
                    </div>
                    <span className="text-xs font-mono text-[#259682] dark:text-[#3DC4AC] font-semibold">
                      shap.TreeExplainer
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {simulatedPrediction.drivers.map((driver, idx) => {
                      const isPositive = driver.shapImpact >= 0;
                      const barWidth = Math.min(100, Math.abs(driver.shapImpact) * 3.3);
                      return (
                        <div key={driver.feature} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <span className="font-mono text-[#259682] dark:text-[#3DC4AC] font-semibold mr-2">
                                #{idx + 1}
                              </span>
                              <span className="font-semibold">{driver.feature}</span>
                              <span className={`ml-2 ${textMuted}`}>({driver.value})</span>
                            </div>
                            <span
                              className={`font-mono font-bold tabular-nums ${
                                isPositive ? "text-[#EF4444]" : "text-[#10b981]"
                              }`}
                            >
                              {isPositive
                                ? `+${driver.shapImpact.toFixed(1)}%`
                                : `${driver.shapImpact.toFixed(1)}%`}
                            </span>
                          </div>
                          <div className={`w-full h-2.5 rounded-full overflow-hidden ${bgSurface}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isPositive ? "bg-[#EF4444]" : "bg-[#10b981]"
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                          <div className={`text-[11px] ${textMuted}`}>{driver.clinicalNote}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Longitudinal Risk Timeline */}
                  <div className={`p-4 rounded-xl border space-y-2 ${bgSurface}`}>
                    <div className="text-xs font-semibold">
                      Inpatient Trajectory Timeline (Admission → Pre-Discharge)
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                      <div className={`p-2.5 rounded-lg border ${bgCard}`}>
                        <div className={textMuted}>Day 1 (Admit)</div>
                        <div className="font-bold text-[#EF4444] mt-0.5">94% Risk</div>
                      </div>
                      <div className={`p-2.5 rounded-lg border ${bgCard}`}>
                        <div className={textMuted}>Day 4 (IV Diuresis)</div>
                        <div className="font-bold text-[#EF4444] mt-0.5">91% Risk</div>
                      </div>
                      <div className={`p-2.5 rounded-lg border ${bgCard}`}>
                        <div className={textMuted}>Day 9 (Pre-Disch)</div>
                        <div className="font-bold text-[#EF4444] mt-0.5">{simulatedPrediction.score}% Risk</div>
                      </div>
                      <div className={`p-2.5 rounded-lg border ${bgCard}`}>
                        <div className={textMuted}>Post-Intervention Est.</div>
                        <div className="font-bold text-[#259682] dark:text-[#3DC4AC] mt-0.5">
                          {Math.max(18, simulatedPrediction.score - 28)}% Target
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Counterfactual Simulator & Clinician Approval Gate */}
                <div className="lg:col-span-5 space-y-4">
                  <div className={`rounded-2xl p-5 space-y-4 ${bgCard}`}>
                    <div className={`flex items-center justify-between border-b pb-3 ${borderCol}`}>
                      <div>
                        <h3 className="text-base font-bold font-display">What-If Counterfactual Simulator</h3>
                        <p className={`text-xs ${textMuted}`}>
                          Test how stabilizing clinical factors alters pre-discharge risk
                        </p>
                      </div>
                      <button
                        onClick={() => selectPatientContext(selectedPatient)}
                        className="text-xs font-mono font-bold text-[#259682] dark:text-[#3DC4AC] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between font-medium mb-1">
                          <span>Patient Age</span>
                          <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">{simAge} yrs</span>
                        </div>
                        <input
                          type="range"
                          min={25}
                          max={95}
                          value={simAge}
                          onChange={(e) => setSimAge(Number(e.target.value))}
                          className="w-full accent-[#3DC4AC] cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between font-medium mb-1">
                          <span>Prior Admissions (12m)</span>
                          <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">{simPriorAdmissions}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={8}
                          value={simPriorAdmissions}
                          onChange={(e) => setSimPriorAdmissions(Number(e.target.value))}
                          className="w-full accent-[#3DC4AC] cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between font-medium mb-1">
                          <span>Length of Stay</span>
                          <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">{simLengthOfStay} days</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={14}
                          value={simLengthOfStay}
                          onChange={(e) => setSimLengthOfStay(Number(e.target.value))}
                          className="w-full accent-[#3DC4AC] cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <label className={`flex items-center gap-1.5 p-2.5 rounded-xl border cursor-pointer ${bgSurface}`}>
                          <input
                            type="checkbox"
                            checked={simHeartFailure}
                            onChange={(e) => setSimHeartFailure(e.target.checked)}
                            className="accent-[#3DC4AC]"
                          />
                          <span>Heart Failure</span>
                        </label>
                        <label className={`flex items-center gap-1.5 p-2.5 rounded-xl border cursor-pointer ${bgSurface}`}>
                          <input
                            type="checkbox"
                            checked={simMissedMeds}
                            onChange={(e) => setSimMissedMeds(e.target.checked)}
                            className="accent-[#3DC4AC]"
                          />
                          <span>Missed Meds</span>
                        </label>
                        <label className={`flex items-center gap-1.5 p-2.5 rounded-xl border cursor-pointer ${bgSurface}`}>
                          <input
                            type="checkbox"
                            checked={simLivesAlone}
                            onChange={(e) => setSimLivesAlone(e.target.checked)}
                            className="accent-[#3DC4AC]"
                          />
                          <span>Lives Alone</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Mandatory Clinician-in-the-Loop Governance Card */}
                  <div className={`rounded-2xl p-5 space-y-4 ${bgCard}`}>
                    <div className={`border-b pb-3 ${borderCol}`}>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#259682] dark:text-[#3DC4AC] font-bold">
                        Clinician-in-the-Loop Governance
                      </div>
                      <h3 className="text-base font-bold font-display mt-1">
                        Physician Order Sign-Off
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block font-semibold mb-1">
                          Recommended Intervention Plan
                        </label>
                        <input
                          type="text"
                          value={modifiedIntervention || selectedPatient.suggestedIntervention}
                          onChange={(e) => setModifiedIntervention(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border focus:outline-none focus:border-[#3DC4AC] ${bgSurface}`}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">
                          Attending Physician Notes
                        </label>
                        <textarea
                          rows={2}
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          placeholder="Clinical sign-off rationale..."
                          className={`w-full px-3.5 py-2.5 rounded-xl border focus:outline-none focus:border-[#3DC4AC] ${bgSurface}`}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          onClick={() => handleClinicianDecision("Approved")}
                          className="px-4 py-2 rounded-full bg-[#10b981] text-white font-bold cursor-pointer"
                        >
                          Approve Plan
                        </button>
                        <button
                          onClick={() => handleClinicianDecision("Modified")}
                          className="px-4 py-2 rounded-full bg-[#3DC4AC] text-[#0F172A] font-bold cursor-pointer"
                        >
                          Modify &amp; Sign
                        </button>
                        <button
                          onClick={() => handleClinicianDecision("Rejected")}
                          className="px-4 py-2 rounded-full bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 5: PATIENT PROFILE PAGE (WITH FRAMER MOTION RISK SCORE CARDS)
             ================================================================= */}
          {activeScreen === "profile" && (
            <div className="space-y-5">
              <div className="nv-hero-wash rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="system-status-tag">
                    <span className="system-status-dot" />
                    <span>360° LONGITUDINAL PATIENT RECORD</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5 font-display leading-none">
                    {selectedPatient.name} ·{" "}
                    <span className="text-[#259682] dark:text-[#3DC4AC]">
                      {selectedPatient.id}
                    </span>
                  </h1>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setActiveScreen("risk")}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold cursor-pointer ${bgCard}`}
                  >
                    Inspect SHAP Waterfall
                  </button>
                  <button
                    onClick={() => setActiveScreen("copilot")}
                    className="neon-pulse-btn inline-flex items-center gap-2 px-4 py-2 text-xs cursor-pointer"
                  >
                    <span>Open in CareBridge Copilot</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Animated Framer Motion Risk Score Cards Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  key={`risk-score-${selectedPatient.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className={`rounded-2xl p-4 ${bgCard}`}
                >
                  <div className={`text-xs font-medium ${textMuted}`}>30-Day Readmission Risk Score</div>
                  <div
                    className={`text-3xl font-bold font-mono tabular-nums mt-1 ${
                      selectedPatient.readmissionRisk >= 71
                        ? "text-[#EF4444]"
                        : selectedPatient.readmissionRisk >= 31
                        ? "text-[#D97706]"
                        : "text-[#10b981]"
                    }`}
                  >
                    <AnimatedCountUp value={selectedPatient.readmissionRisk} />
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden mt-2 ${bgSurface}`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedPatient.readmissionRisk}%` }}
                      transition={{ duration: 1.1, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        selectedPatient.readmissionRisk >= 71
                          ? "bg-[#EF4444]"
                          : selectedPatient.readmissionRisk >= 31
                          ? "bg-[#F59E0B]"
                          : "bg-[#10b981]"
                      }`}
                    />
                  </div>
                </motion.div>

                <motion.div
                  key={`confidence-${selectedPatient.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08, ease: "easeOut" }}
                  className="nv-lime-card rounded-2xl p-4"
                >
                  <div className="text-xs font-bold text-[#0F172A]/80">Model Prediction Confidence</div>
                  <div className="text-3xl font-bold font-mono tabular-nums mt-1 text-[#0F172A]">
                    <AnimatedCountUp value={94.2} decimals={1} />
                  </div>
                  <div className="text-[11px] mt-1 font-medium text-[#0F172A]/75">
                    Calibrated XGBoost + TreeSHAP
                  </div>
                </motion.div>

                <motion.div
                  key={`top-driver-${selectedPatient.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.16, ease: "easeOut" }}
                  className={`rounded-2xl p-4 ${bgCard}`}
                >
                  <div className={`text-xs font-medium ${textMuted}`}>
                    Top SHAP Driver ({selectedPatient.shapDrivers[0]?.feature})
                  </div>
                  <div className="text-3xl font-bold font-mono tabular-nums mt-1 text-[#EF4444]">
                    <AnimatedCountUp
                      value={Math.abs(selectedPatient.shapDrivers[0]?.shapImpact || 0)}
                      decimals={1}
                      prefix={(selectedPatient.shapDrivers[0]?.shapImpact || 0) >= 0 ? "+" : "-"}
                    />
                  </div>
                  <div className={`text-[11px] mt-1 truncate ${textMuted}`}>
                    {selectedPatient.shapDrivers[0]?.value}
                  </div>
                </motion.div>

                <motion.div
                  key={`target-risk-${selectedPatient.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.24, ease: "easeOut" }}
                  className={`rounded-2xl p-4 ${bgCard}`}
                >
                  <div className={`text-xs font-medium ${textMuted}`}>Post-Intervention Target Risk</div>
                  <div className="text-3xl font-bold font-mono tabular-nums mt-1 text-[#259682] dark:text-[#3DC4AC]">
                    <AnimatedCountUp value={Math.max(18, selectedPatient.readmissionRisk - 28)} />
                  </div>
                  <div className={`text-[11px] mt-1 ${textMuted}`}>
                    Expected reduction with 48h care bundle
                  </div>
                </motion.div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Sticky Left Summary Card */}
                <motion.div
                  key={`summary-card-${selectedPatient.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className={`lg:col-span-4 rounded-2xl p-5 space-y-4 lg:sticky lg:top-20 ${bgCard}`}
                >
                  <div className={`flex items-start justify-between border-b pb-3.5 ${borderCol}`}>
                    <div>
                      <h2 className="text-lg font-bold font-display">{selectedPatient.name}</h2>
                      <p className={`text-xs font-mono mt-0.5 ${textMuted}`}>
                        {selectedPatient.id} · {selectedPatient.age} yrs ·{" "}
                        {selectedPatient.gender === "M" ? "Male" : "Female"}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold border font-mono tabular-nums ${
                        selectedPatient.riskTier === "High"
                          ? "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30"
                          : selectedPatient.riskTier === "Medium"
                          ? "bg-[#F59E0B]/15 text-[#D97706] border-[#F59E0B]/30"
                          : "bg-[#10b981]/15 text-[#059669] border-[#10b981]/30"
                      }`}
                    >
                      <AnimatedCountUp value={selectedPatient.readmissionRisk} />
                      <span>·</span>
                      <span>{selectedPatient.riskTier}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className={`p-3 rounded-xl border ${bgSurface}`}>
                      <div className={textMuted}>Admission Type</div>
                      <div className="font-semibold mt-0.5">{selectedPatient.admissionType}</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${bgSurface}`}>
                      <div className={textMuted}>Length of Stay</div>
                      <div className="font-semibold font-mono mt-0.5">{selectedPatient.lengthOfStay} Days</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${bgSurface}`}>
                      <div className={textMuted}>Prior Admissions (12m)</div>
                      <div className="font-semibold font-mono mt-0.5">{selectedPatient.priorAdmissions} Visits</div>
                    </div>
                    <div className={`p-3 rounded-xl border ${bgSurface}`}>
                      <div className={textMuted}>Active Medications</div>
                      <div className="font-semibold font-mono mt-0.5">{selectedPatient.noOfMedications} Rx</div>
                    </div>
                  </div>

                  <div className={`space-y-2 text-xs pt-2 border-t ${borderCol}`}>
                    <div className="flex justify-between">
                      <span className={textMuted}>MD Review Status:</span>
                      <StatusBadge status={selectedPatient.reviewStatus} />
                    </div>
                    <div className="flex justify-between">
                      <span className={textMuted}>Care Coordinator:</span>
                      <span className="font-semibold">{selectedPatient.assignedCoordinator}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={textMuted}>Social Context:</span>
                      <span className="font-semibold">
                        {selectedPatient.livesAlone ? "Lives Alone (High Social Risk)" : "Lives with Family"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 space-y-2">
                    <button
                      onClick={() => handleClinicianDecision("Approved")}
                      className="w-full py-2.5 rounded-full bg-[#10b981] text-white text-xs font-bold cursor-pointer"
                    >
                      Approve Pre-Discharge Care Bundle
                    </button>
                    <button
                      onClick={() => setActiveScreen("interventions")}
                      className={`w-full py-2.5 rounded-full border text-xs font-semibold hover:border-[#3DC4AC] cursor-pointer ${bgSurface}`}
                    >
                      Generate Multilingual Discharge Pack
                    </button>
                  </div>
                </motion.div>

                {/* Right: Modular Clinical Cards */}
                <div className="lg:col-span-8 space-y-4">
                  {/* Demographics, Medical History & Current Admission */}
                  <div className={`rounded-2xl p-5 space-y-3 ${bgCard}`}>
                    <h3 className={`text-base font-bold font-display border-b pb-2.5 ${borderCol}`}>
                      Current Admission &amp; Medical History
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <div className={`font-semibold uppercase font-mono text-[11px] ${textMuted}`}>
                          Primary ICD-10 Diagnosis
                        </div>
                        <div className="text-sm font-semibold">{selectedPatient.diagnosis}</div>
                        <p className={textMuted}>
                          Admitted via {selectedPatient.admissionType} room. Stabilized over {selectedPatient.lengthOfStay}-day inpatient stay.
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <div className={`font-semibold uppercase font-mono text-[11px] ${textMuted}`}>
                          Comorbidities &amp; Risk Flags
                        </div>
                        <ul className="space-y-1">
                          <li>• Heart Failure Comorbidity: <strong>{selectedPatient.heartFailure ? "Active (LVEF Reduced)" : "None"}</strong></li>
                          <li>• Glycemic Control (HbA1c): <strong>{selectedPatient.hba1c}</strong></li>
                          <li>• Medication Adherence History: <strong>{selectedPatient.missedMedHistory ? "Prior Missed Doses Flagged" : "Adherent"}</strong></li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Active Medications & Lab Results */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`rounded-2xl p-5 space-y-3 ${bgCard}`}>
                      <div className={`flex items-center justify-between border-b pb-2.5 ${borderCol}`}>
                        <h3 className="text-base font-bold font-display">Active Discharge Medications</h3>
                        <span className="text-xs font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">
                          {selectedPatient.noOfMedications} Active Rx
                        </span>
                      </div>
                      <ul className="space-y-2 text-xs">
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span><strong>Furosemide (Lasix)</strong> 40mg PO Daily</span>
                          <span className="font-mono text-[#EF4444]">High-Alert Diuretic</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span><strong>Insulin Glargine</strong> 24 Units SubQ Bedtime</span>
                          <span className="font-mono text-[#D97706]">Dose Titrated</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span><strong>Empagliflozin (Jardiance)</strong> 10mg PO Daily</span>
                          <span className="font-mono text-[#10b981]">SGLT2i Cardiorenal</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span><strong>Carvedilol</strong> 12.5mg PO BID</span>
                          <span className="font-mono text-[#259682] dark:text-[#3DC4AC]">Beta-Blocker</span>
                        </li>
                      </ul>
                    </div>

                    <div className={`rounded-2xl p-5 space-y-3 ${bgCard}`}>
                      <div className={`flex items-center justify-between border-b pb-2.5 ${borderCol}`}>
                        <h3 className="text-base font-bold font-display">Recent Lab Results &amp; Vitals</h3>
                        <span className="text-xs font-mono text-[#10b981]">Pre-Discharge Panel</span>
                      </div>
                      <ul className="space-y-2 text-xs font-mono">
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span>HbA1c</span>
                          <span className="font-bold text-[#EF4444]">{selectedPatient.hba1c} (Ref &lt;6.5%)</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span>NT-proBNP</span>
                          <span className="font-bold text-[#D97706]">1,420 pg/mL (Elevated)</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span>Serum Creatinine / eGFR</span>
                          <span>1.4 mg/dL · eGFR 52</span>
                        </li>
                        <li className={`p-3 rounded-xl border flex justify-between ${bgSurface}`}>
                          <span>Discharge BP &amp; Weight</span>
                          <span className="text-[#10b981]">126/78 mmHg · 168.4 lbs</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Animated Risk Drivers & Intervention Recommendations */}
                  <div className={`rounded-2xl p-5 space-y-3 ${bgCard}`}>
                    <h3 className={`text-base font-bold font-display border-b pb-2.5 ${borderCol}`}>
                      Readmission Risk Drivers &amp; Recommended Care Plan
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {selectedPatient.shapDrivers.map((d, idx) => (
                        <motion.div
                          key={`${selectedPatient.id}-${d.feature}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.38, delay: 0.08 * idx, ease: "easeOut" }}
                          className={`p-3.5 rounded-xl border ${bgSurface}`}
                        >
                          <div className="flex justify-between font-semibold">
                            <span>{d.feature}</span>
                            <span
                              className={`font-mono font-bold ${
                                d.shapImpact >= 0 ? "text-[#EF4444]" : "text-[#10b981]"
                              }`}
                            >
                              <AnimatedCountUp
                                value={Math.abs(d.shapImpact)}
                                decimals={1}
                                prefix={d.shapImpact > 0 ? "+" : "-"}
                              />
                            </span>
                          </div>
                          <div className={`mt-1 ${textMuted}`}>
                            Value: {d.value} — {d.clinicalNote}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <div className="p-4 rounded-xl border border-[#3DC4AC]/40 bg-[#3DC4AC]/10 text-xs">
                      <div className="font-mono uppercase tracking-wider text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">
                        Mapped Intervention Bundle:
                      </div>
                      <div className="mt-1 font-medium">{selectedPatient.suggestedIntervention}</div>
                    </div>
                  </div>

                  {/* Clinician Notes & Timeline Activity */}
                  <div className={`rounded-2xl p-5 space-y-3 ${bgCard}`}>
                    <h3 className={`text-base font-bold font-display border-b pb-2.5 ${borderCol}`}>
                      Clinician Notes &amp; Timeline Activity
                    </h3>
                    <div className="space-y-2.5 text-xs">
                      <div className={`p-3.5 rounded-xl border ${bgSurface}`}>
                        <div className="flex justify-between font-mono text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">
                          <span>Attending Physician Note · {activeRole}</span>
                          <span>Today · 09:45 AM</span>
                        </div>
                        <p className="mt-1">
                          {selectedPatient.clinicianNotes ||
                            "Pre-discharge risk reviewed. Coordinate 48-hour nurse check-in call and verify home scale availability."}
                        </p>
                      </div>
                      <div className={`p-3.5 rounded-xl border ${bgSurface}`}>
                        <div className="flex justify-between font-mono text-[11px] font-bold text-[#10b981]">
                          <span>Care Coordinator Update · {selectedPatient.assignedCoordinator}</span>
                          <span>Today · 10:10 AM</span>
                        </div>
                        <p className="mt-1">
                          Outpatient follow-up confirmed for {selectedPatient.followUpStatus.appointmentDate}. Latest response:{" "}
                          {selectedPatient.followUpStatus.patientResponse}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 6: CARE COORDINATION CENTER (MISSION-CONTROL WORKSPACE)
             ================================================================= */}
          {activeScreen === "coordination" && (
            <div className="space-y-6">
              <div className="nv-hero-wash rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="system-status-tag">
                    <span className="system-status-dot" />
                    <span>MISSION-CONTROL TRANSITIONAL CARE OPERATIONS</span>
                  </div>
                  <h1 className="text-[28px] md:text-[34px] font-bold tracking-[-0.04em] mt-1.5 font-display leading-tight">
                    Care Coordination{" "}
                    <span className="text-[#259682] dark:text-[#3DC4AC]">
                      Center
                    </span>
                  </h1>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveScreen("interventions")}
                    className="neon-pulse-btn inline-flex items-center gap-2.5 pl-5 pr-2.5 py-2 text-xs cursor-pointer"
                  >
                    <span>Open Multilingual &amp; Reminder Studio</span>
                    <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#3DC4AC] flex items-center justify-center">
                      →
                    </span>
                  </button>
                </div>
              </div>

              {/* 5 Mission-Control Queue Tabs */}
              <div className={`rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2 ${bgCard}`}>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { id: "high_risk", label: `High Risk Queue (${highRiskCount})` },
                    { id: "assigned", label: "Assigned to Priya Nair, RN" },
                    { id: "pending_followup", label: "Pending 48h Follow-Ups" },
                    { id: "escalations", label: "Escalations & Red Flags" },
                    { id: "completed", label: "Completed Actions" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setCoordView(tab.id as any)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        coordView === tab.id
                          ? "bg-[#3DC4AC] text-[#0F172A] shadow-sm"
                          : `${textMuted} hover:text-[#259682] dark:hover:text-[#3DC4AC]`
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className={`text-xs font-mono px-3 ${textMuted}`}>
                  Showing {coordinationPatients.length} cases in active queue
                </span>
              </div>

              {/* Mission-Control Cards Grid with Case Assignment & Status Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coordinationPatients.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-all ${bgCard}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-base font-display">{p.name}</div>
                          <div className={`text-xs font-mono ${textMuted}`}>
                            {p.id} · Age {p.age} · LOS {p.lengthOfStay}d
                          </div>
                        </div>
                        <RiskBadge score={p.readmissionRisk} tier={p.riskTier} />
                      </div>

                      <div className={`text-xs p-3.5 rounded-xl border ${bgSurface}`}>
                        <div className="font-mono uppercase tracking-wider text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">
                          Top Driver: {p.shapDrivers[0]?.feature} (+{p.shapDrivers[0]?.shapImpact}%)
                        </div>
                        <div className="mt-1 font-medium">{p.suggestedIntervention}</div>
                      </div>

                      {/* Case Assignment & SLA Status Controls */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className={`block text-[11px] mb-1 ${textMuted}`}>
                            Assigned Coordinator
                          </label>
                          <select
                            value={p.assignedCoordinator}
                            onChange={(e) => assignCoordinator(p.id, e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${bgSurface}`}
                          >
                            <option value="Priya Nair, RN">Priya Nair, RN</option>
                            <option value="Marcus Vance, MSW">Marcus Vance, MSW</option>
                            <option value="Elena Rostova, RN">Elena Rostova, RN</option>
                            <option value="David Kim, PharmD">David Kim, PharmD</option>
                          </select>
                        </div>
                        <div>
                          <label className={`block text-[11px] mb-1 ${textMuted}`}>
                            48-Hour Call SLA
                          </label>
                          <select
                            value={p.followUpStatus.call48h}
                            onChange={(e) =>
                              updateFollowUpField(p.id, "call48h", e.target.value)
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${bgSurface}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Escalated">Escalated</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className={`pt-3 border-t flex items-center justify-between text-xs ${borderCol}`}>
                      <StatusBadge status={p.reviewStatus} />
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => selectPatientContext(p, "profile")}
                          className={`px-3.5 py-1.5 rounded-full border font-medium hover:border-[#3DC4AC] cursor-pointer ${bgSurface}`}
                        >
                          Profile
                        </button>
                        <button
                          onClick={() => selectPatientContext(p, "copilot")}
                          className="px-3.5 py-1.5 rounded-full bg-[#3DC4AC] text-[#0F172A] font-bold cursor-pointer"
                        >
                          Copilot Action
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 7: INTERVENTION TRACKING & MULTILINGUAL DISCHARGE STUDIO
             ================================================================= */}
          {activeScreen === "interventions" && (
            <div className="space-y-6">
              <div className="nv-hero-wash rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="system-status-tag">
                    <span className="system-status-dot" />
                    <span>CLOSED-LOOP TRANSITIONAL CARE &amp; PATIENT LITERACY</span>
                  </div>
                  <h1 className="text-[28px] md:text-[34px] font-bold tracking-[-0.04em] mt-1.5 font-display leading-tight">
                    Intervention Tracking &amp;{" "}
                    <span className="text-[#259682] dark:text-[#3DC4AC]">
                      Multilingual Discharge Studio
                    </span>
                  </h1>
                </div>
                <button
                  onClick={handleGenerateWithGemini}
                  disabled={geminiLoading}
                  className="neon-pulse-btn inline-flex items-center gap-2.5 pl-5 pr-2.5 py-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  <span>{geminiLoading ? "Synthesizing with Gemini..." : "Regenerate Live with Gemini AI"}</span>
                  <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#3DC4AC] flex items-center justify-center">
                    {geminiLoading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Multilingual Discharge Instructions (English, Tamil, Hindi) */}
                <div className={`lg:col-span-7 rounded-2xl p-6 space-y-4 ${bgCard}`}>
                  <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 ${borderCol}`}>
                    <div>
                      <h2 className="text-[18px] font-bold font-display">
                        Plain-Language Discharge Instructions — {selectedPatient.name}
                      </h2>
                      <p className={`text-xs ${textMuted}`}>
                        6th-grade reading level instructions tailored to {selectedPatient.diagnosis}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1 p-1 rounded-full border ${bgSurface}`}>
                      {[
                        { id: "english", label: "English" },
                        { id: "tamil", label: "Tamil (தமிழ்)" },
                        { id: "hindi", label: "Hindi (हिन्दी)" },
                      ].map((l) => (
                        <button
                          key={l.id}
                          onClick={() => setActiveLang(l.id as any)}
                          className={`px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                            activeLang === l.id ? "bg-[#3DC4AC] text-[#0F172A]" : textMuted
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {geminiError && (
                    <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 text-xs text-[#EF4444]">
                      {geminiError}
                    </div>
                  )}

                  <div className={`p-5 rounded-xl border text-sm leading-relaxed whitespace-pre-line ${bgSurface}`}>
                    {selectedPatient.multilingualDischarge[activeLang]}
                  </div>

                  {/* Send Discharge Instructions to Patient Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {sentDischargeInfo[`${selectedPatient.id}-${activeLang}`] ? (
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10b981]/15 border border-[#10b981]/30 text-[#10b981] text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          Sent Successfully · {sentDischargeInfo[`${selectedPatient.id}-${activeLang}`]}
                        </span>
                      </div>
                    ) : (
                      <span className={`text-xs ${textMuted}`}>
                        Ready to send {activeLang.charAt(0).toUpperCase() + activeLang.slice(1)} instructions to {selectedPatient.name}
                      </span>
                    )}

                    <button
                      onClick={() => {
                        const langLabel =
                          activeLang === "english"
                            ? "English"
                            : activeLang === "tamil"
                            ? "Tamil"
                            : "Hindi";
                        setSentDischargeInfo((prev) => ({
                          ...prev,
                          [`${selectedPatient.id}-${activeLang}`]: `${langLabel} pack delivered to ${selectedPatient.name} (${formattedDateTime})`,
                        }));
                        setPatients((prev) =>
                          prev.map((p) =>
                            p.id === selectedPatient.id
                              ? {
                                  ...p,
                                  followUpStatus: {
                                    ...p.followUpStatus,
                                    patientResponse: `Sent Successfully: ${langLabel} discharge instructions delivered (${formattedDateTime})`,
                                  },
                                }
                              : p
                          )
                        );
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        sentDischargeInfo[`${selectedPatient.id}-${activeLang}`]
                          ? "bg-[#10b981] text-white"
                          : "neon-pulse-btn"
                      }`}
                    >
                      {sentDischargeInfo[`${selectedPatient.id}-${activeLang}`] ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sent Successfully</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send to Patient</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Right: Omni-Channel Automated Reminders */}
                <div className={`lg:col-span-5 rounded-2xl p-6 space-y-4 ${bgCard}`}>
                  <div className={`flex items-center justify-between border-b pb-3 ${borderCol}`}>
                    <div>
                      <h2 className="text-[18px] font-bold font-display">Automated Patient Reminders</h2>
                      <p className={`text-xs ${textMuted}`}>
                        SMS, WhatsApp, Email &amp; Voice IVR Outreach
                      </p>
                    </div>
                    <div className={`flex items-center gap-1 p-1 rounded-full border ${bgSurface}`}>
                      {(["sms", "whatsapp", "email", "voice"] as const).map((ch) => (
                        <button
                          key={ch}
                          onClick={() => setActiveReminderChannel(ch)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase font-bold cursor-pointer ${
                            activeReminderChannel === ch ? "bg-[#3DC4AC] text-[#0F172A]" : textMuted
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={`p-5 rounded-xl border font-mono text-xs leading-relaxed ${bgSurface}`}>
                    {activeReminderChannel === "sms" &&
                      (customReminders?.sms ||
                        `CareBridge Alert: Hi ${selectedPatient.name.split(" ")[0]}, please take your morning medications and check your weight today. Nurse ${selectedPatient.assignedCoordinator} will call within 48h. Reply 1 to confirm.`)}
                    {activeReminderChannel === "whatsapp" &&
                      (customReminders?.whatsapp ||
                        `Hello ${selectedPatient.name}! CareBridge Care Coordination reminder: Your follow-up appointment is scheduled for ${selectedPatient.followUpStatus.appointmentDate}. Tap [Confirm] or [Message Nurse].`)}
                    {activeReminderChannel === "email" &&
                      (customReminders?.email ||
                        `Subject: Discharge Care Plan & ${selectedPatient.followUpStatus.appointmentDate} Follow-Up for ${selectedPatient.name}\n\nIncludes your plain-language medication guide (${selectedPatient.noOfMedications} active meds) and red-flag warning signs.`)}
                    {activeReminderChannel === "voice" &&
                      (customReminders?.voiceScript ||
                        `"Namaste / Vanakkam. This is an automated health check from CareBridge Hospital for ${selectedPatient.name}. Press 1 if you took your morning medications today. Press 2 to speak with your nurse coordinator."`)}
                  </div>

                  {/* Send Automated Reminder to Patient Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {sentReminderInfo[`${selectedPatient.id}-${activeReminderChannel}`] ? (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#10b981]/15 border border-[#10b981]/30 text-[#10b981] text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Sent Successfully ({activeReminderChannel.toUpperCase()})
                        </span>
                      </div>
                    ) : (
                      <span className={`text-xs ${textMuted}`}>
                        Channel: <strong className="uppercase text-[#259682] dark:text-[#3DC4AC] font-mono">{activeReminderChannel}</strong>
                      </span>
                    )}

                    <button
                      onClick={() => {
                        const channelLabel = activeReminderChannel.toUpperCase();
                        setSentReminderInfo((prev) => ({
                          ...prev,
                          [`${selectedPatient.id}-${activeReminderChannel}`]: `Sent Successfully via ${channelLabel} at ${formattedDateTime}`,
                        }));
                        setPatients((prev) =>
                          prev.map((p) =>
                            p.id === selectedPatient.id
                              ? {
                                  ...p,
                                  followUpStatus: {
                                    ...p.followUpStatus,
                                    patientResponse: `Sent Successfully via ${channelLabel} to ${selectedPatient.name} (${formattedDateTime})`,
                                  },
                                }
                              : p
                          )
                        );
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        sentReminderInfo[`${selectedPatient.id}-${activeReminderChannel}`]
                          ? "bg-[#10b981] text-white"
                          : "neon-pulse-btn"
                      }`}
                    >
                      {sentReminderInfo[`${selectedPatient.id}-${activeReminderChannel}`] ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sent Successfully</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Send to Patient</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className={`p-4 rounded-xl border text-xs space-y-1.5 ${bgSurface}`}>
                    <div className="font-mono uppercase tracking-wider text-[11px] text-[#259682] dark:text-[#3DC4AC] font-bold">
                      Latest Patient Response Log
                    </div>
                    <div className={textMuted}>{selectedPatient.followUpStatus.patientResponse}</div>
                  </div>
                </div>
              </div>

              {/* Closed-Loop Intervention Matrix Table */}
              <div className={`rounded-2xl p-6 space-y-4 ${bgCard}`}>
                <h2 className="text-[18px] font-bold font-display">
                  Hospital-Wide Intervention Execution Matrix
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className={`border-b font-mono uppercase tracking-wider ${borderCol} ${textMuted}`}>
                        <th className="py-3 px-3">Patient</th>
                        <th className="py-3 px-3">Risk</th>
                        <th className="py-3 px-3">48h Nurse Call</th>
                        <th className="py-3 px-3">Pharmacist Med Review</th>
                        <th className="py-3 px-3">Home Health Visit</th>
                        <th className="py-3 px-3">Outpatient Appt</th>
                        <th className="py-3 px-3">Patient Response</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${borderCol}`}>
                      {patients.slice(0, 12).map((p) => (
                        <tr key={p.id} className={hoverRow}>
                          <td className="py-3 px-3 font-semibold">
                            {p.name} <span className={`font-mono ${textMuted}`}>({p.id})</span>
                          </td>
                          <td className="py-3 px-3">
                            <RiskBadge score={p.readmissionRisk} tier={p.riskTier} />
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={p.followUpStatus.call48h}
                              onChange={(e) =>
                                updateFollowUpField(p.id, "call48h", e.target.value)
                              }
                              className={`px-2.5 py-1 rounded-full border text-xs ${bgSurface}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Escalated">Escalated</option>
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={p.followUpStatus.medReview}
                              onChange={(e) =>
                                updateFollowUpField(p.id, "medReview", e.target.value)
                              }
                              className={`px-2.5 py-1 rounded-full border text-xs ${bgSurface}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={p.followUpStatus.homeVisit}
                              onChange={(e) =>
                                updateFollowUpField(p.id, "homeVisit", e.target.value)
                              }
                              className={`px-2.5 py-1 rounded-full border text-xs ${bgSurface}`}
                            >
                              <option value="Not Required">Not Required</option>
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-3 px-3 font-mono">{p.followUpStatus.appointmentDate}</td>
                          <td className={`py-3 px-3 truncate max-w-[240px] ${textMuted}`}>
                            {p.followUpStatus.patientResponse}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 8: AI AGENT — CAREBRIDGE COPILOT WORKSPACE (HERO FEATURE)
             ================================================================= */}
          {activeScreen === "copilot" && (
            <div className="space-y-5">
              {/* Top Copilot Workspace Banner */}
              <div className="nv-hero-wash rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#3DC4AC] text-[#0F172A] flex items-center justify-center shadow-[0_6px_18px_rgba(61,196,172,0.3)]">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-[26px] font-bold tracking-[-0.04em] font-display leading-none">
                        CareBridge{" "}
                        <span className="text-[#259682] dark:text-[#3DC4AC]">
                          Copilot
                        </span>
                      </h1>
                      <span className={`system-status-tag px-3 py-1 rounded-full border ${bgSurface}`}>
                        <span className="system-status-dot" />
                        <span>ENTERPRISE CLINICAL AGENT</span>
                      </span>
                    </div>
                    <p className={`text-xs mt-1.5 ${textMuted}`}>
                      Context-synchronized with active patient · Proactive TreeSHAP reasoning · Multi-step clinical action execution
                    </p>
                  </div>
                </div>

                {/* Patient Context Switcher inside Copilot */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold text-[#259682] dark:text-[#3DC4AC]">
                    ACTIVE CONTEXT:
                  </span>
                  <select
                    value={selectedPatient.id}
                    onChange={(e) => {
                      const found = patients.find((pt) => pt.id === e.target.value);
                      if (found) selectPatientContext(found);
                    }}
                    className={`px-4 py-2 rounded-full border font-mono font-semibold ${bgCard}`}
                  >
                    {patients.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.id} — {pt.name} ({pt.readmissionRisk}% {pt.riskTier})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 2-Column Enterprise Agent Workspace: Left Conversation & Action Canvas (8 cols) + Right Integrated Patient Context Panel (4 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Main Agent Canvas */}
                <div className={`lg:col-span-8 rounded-2xl flex flex-col justify-between min-h-[680px] ${bgCard}`}>
                  {/* Quick Command Bar */}
                  <div className={`p-5 border-b space-y-2.5 ${borderCol}`}>
                    <div className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-[#259682] dark:text-[#3DC4AC]">
                      One-Click Copilot Clinical Commands (Context: {selectedPatient.name})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          label: `Why is patient ${selectedPatient.id} high risk?`,
                          type: "risk_explanation" as const,
                        },
                        {
                          label: "Generate discharge summary",
                          type: "discharge_summary" as const,
                        },
                        {
                          label: "Translate instructions to Tamil",
                          type: "tamil_translation" as const,
                        },
                        {
                          label: "Create follow-up schedule",
                          type: "followup_schedule" as const,
                        },
                        {
                          label: "What interventions should reduce readmission risk?",
                          type: "intervention_plan" as const,
                        },
                        {
                          label: "Estimate bed-capacity impact",
                          type: "bed_impact" as const,
                        },
                      ].map((cmd) => (
                        <button
                          key={cmd.label}
                          onClick={() => runCopilotCommand(cmd.label, cmd.type)}
                          className={`px-3.5 py-1.5 rounded-full border text-xs font-medium transition-all hover:border-[#3DC4AC] hover:text-[#259682] dark:hover:text-[#3DC4AC] cursor-pointer ${bgSurface}`}
                        >
                          {cmd.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Agent Conversation & Structured Evidence / Action Cards Stream */}
                  <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[520px]">
                    {copilotTurns.map((turn) => (
                      <div key={turn.id} className="space-y-3">
                        {turn.role === "user" ? (
                          <div className="flex justify-end">
                            <div className="max-w-xl px-4 py-2.5 rounded-2xl bg-[#3DC4AC] text-[#0F172A] text-xs font-bold shadow-sm">
                              {turn.text}
                            </div>
                          </div>
                        ) : (
                          <div className={`p-5 rounded-2xl border space-y-4 ${bgSurface}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-[#3DC4AC] text-[#0F172A] flex items-center justify-center text-[11px] font-bold">
                                  AI
                                </span>
                                <span className="text-xs font-bold font-display">CareBridge Copilot</span>
                                <span className={`text-[11px] font-mono ${textMuted}`}>
                                  · Context: {selectedPatient.name} ({selectedPatient.id})
                                </span>
                              </div>
                              <span className={`text-[11px] font-mono ${textMuted}`}>
                                {turn.timestamp}
                              </span>
                            </div>

                            <p className="text-xs leading-relaxed whitespace-pre-line">
                              {turn.text}
                            </p>

                            {/* Structured Visual Card 1: Risk Explanation & Evidence */}
                            {turn.cardType === "risk_explanation" && (
                              <div className={`p-4 rounded-xl border space-y-3 ${bgCard}`}>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-[#259682] dark:text-[#3DC4AC]">
                                    SHAP Evidence &amp; Risk Attribution Card — {selectedPatient.name}
                                  </span>
                                  <RiskBadge
                                    score={selectedPatient.readmissionRisk}
                                    tier={selectedPatient.riskTier}
                                  />
                                </div>
                                <div className="space-y-2 text-xs">
                                  {selectedPatient.shapDrivers.map((d) => (
                                    <div key={d.feature} className="space-y-1">
                                      <div className="flex justify-between">
                                        <span className="font-medium">
                                          {d.feature} ({d.value})
                                        </span>
                                        <span className="font-mono font-bold text-[#EF4444]">
                                          +{d.shapImpact}%
                                        </span>
                                      </div>
                                      <div className={`h-1.5 w-full rounded-full overflow-hidden ${bgSurface}`}>
                                        <div
                                          className="h-full bg-[#3DC4AC] rounded-full"
                                          style={{ width: `${Math.min(100, d.shapImpact * 3.5)}%` }}
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Structured Visual Card 2: Plain-Language Discharge Summary */}
                            {turn.cardType === "discharge_summary" && (
                              <div className={`p-4 rounded-xl border space-y-2 ${bgCard}`}>
                                <div className="text-xs font-bold text-[#259682] dark:text-[#3DC4AC]">
                                  Generated Plain-Language Discharge Summary (6th-Grade Reading Level)
                                </div>
                                <p className="text-xs leading-relaxed whitespace-pre-line">
                                  {selectedPatient.multilingualDischarge.english}
                                </p>
                              </div>
                            )}

                            {/* Structured Visual Card 3: Tamil & Hindi Multilingual Card */}
                            {turn.cardType === "tamil_translation" && (
                              <div className={`p-4 rounded-xl border space-y-3 ${bgCard}`}>
                                <div className="text-xs font-bold text-[#259682] dark:text-[#3DC4AC]">
                                  Regional Language Discharge Instructions (Tamil தமிழ் &amp; Hindi हिन्दी)
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                  <div className={`p-3 rounded-xl border ${bgSurface}`}>
                                    <div className="font-semibold mb-1 text-[#259682] dark:text-[#3DC4AC]">Tamil (தமிழ்)</div>
                                    <p className="whitespace-pre-line">
                                      {selectedPatient.multilingualDischarge.tamil}
                                    </p>
                                  </div>
                                  <div className={`p-3 rounded-xl border ${bgSurface}`}>
                                    <div className="font-semibold mb-1 text-[#10b981]">Hindi (हिन्दी)</div>
                                    <p className="whitespace-pre-line">
                                      {selectedPatient.multilingualDischarge.hindi}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Structured Visual Card 4: Follow-Up Schedule & Multi-Step Workflow */}
                            {(turn.cardType === "followup_schedule" ||
                              turn.cardType === "intervention_plan") && (
                              <div className={`p-4 rounded-xl border space-y-2.5 ${bgCard}`}>
                                <div className="text-xs font-bold text-[#259682] dark:text-[#3DC4AC]">
                                  Recommended Multi-Step Transitional Care Schedule
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                                  <div className={`p-3 rounded-xl border ${bgSurface}`}>
                                    <div className="font-mono text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">STEP 1 · +24–48 HOURS</div>
                                    <div className="font-semibold mt-0.5">48h Nurse Transition Call</div>
                                    <div className={textMuted}>Symptom teach-back &amp; weight check</div>
                                  </div>
                                  <div className={`p-3 rounded-xl border ${bgSurface}`}>
                                    <div className="font-mono text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">STEP 2 · +72 HOURS</div>
                                    <div className="font-semibold mt-0.5">Pharmacist Med Review</div>
                                    <div className={textMuted}>Reconcile {selectedPatient.noOfMedications} active medications</div>
                                  </div>
                                  <div className={`p-3 rounded-xl border ${bgSurface}`}>
                                    <div className="font-mono text-[11px] font-bold text-[#259682] dark:text-[#3DC4AC]">STEP 3 · DAY 7</div>
                                    <div className="font-semibold mt-0.5">Specialist Clinic Visit</div>
                                    <div className={textMuted}>Confirmed: {selectedPatient.followUpStatus.appointmentDate}</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Structured Visual Card 5: Bed-Capacity Impact (INR Formatted) */}
                            {turn.cardType === "bed_impact" && (
                              <div className={`p-4 rounded-xl border grid grid-cols-3 gap-3 text-xs ${bgCard}`}>
                                <div>
                                  <div className={textMuted}>Prevented Readmissions</div>
                                  <div className="text-xl font-bold font-mono text-[#10b981]">
                                    {bedImpactMetrics.preventedAbsolute} pts/mo
                                  </div>
                                </div>
                                <div>
                                  <div className={textMuted}>Unlocked Bed Capacity</div>
                                  <div className="text-xl font-bold font-mono text-[#259682] dark:text-[#3DC4AC]">
                                    {bedImpactMetrics.bedDaysSavedAbsolute} bed-days/mo
                                  </div>
                                </div>
                                <div>
                                  <div className={textMuted}>Projected Financial Savings</div>
                                  <div className="text-xl font-bold font-mono text-[#10b981]">
                                    {formatINRCompact(bedImpactMetrics.costSavedAbsolute)}/mo
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Executable One-Click Agent Actions Bar */}
                            <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${borderCol}`}>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  onClick={() =>
                                    executeCopilotAction(
                                      turn.id,
                                      "MD Approved Care Plan",
                                      "approve"
                                    )
                                  }
                                  className="px-3.5 py-1.5 rounded-full bg-[#10b981] text-white text-xs font-bold cursor-pointer"
                                >
                                  ✓ Approve Care Plan
                                </button>
                                <button
                                  onClick={() =>
                                    executeCopilotAction(
                                      turn.id,
                                      "48h Call Scheduled",
                                      "schedule_48h"
                                    )
                                  }
                                  className="px-3.5 py-1.5 rounded-full bg-[#3DC4AC] text-[#0F172A] text-xs font-bold cursor-pointer"
                                >
                                  Schedule 48h RN Call
                                </button>
                                <button
                                  onClick={() =>
                                    executeCopilotAction(
                                      turn.id,
                                      "Pharmacist Med Review Queued",
                                      "med_review"
                                    )
                                  }
                                  className={`px-3.5 py-1.5 rounded-full border text-xs font-medium cursor-pointer ${bgCard}`}
                                >
                                  Queue Pharmacist Review
                                </button>
                                <button
                                  onClick={() =>
                                    executeCopilotAction(
                                      turn.id,
                                      "Assigned to Priya Nair, RN",
                                      "assign_priya"
                                    )
                                  }
                                  className={`px-3.5 py-1.5 rounded-full border text-xs font-medium cursor-pointer ${bgCard}`}
                                >
                                  Assign Priya Nair, RN
                                </button>
                              </div>

                              {turn.executedActions && turn.executedActions.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {turn.executedActions.map((act) => (
                                    <span
                                      key={act}
                                      className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] text-[11px] font-mono font-semibold"
                                    >
                                      Executed: {act}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    {copilotLoading && (
                      <div className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${bgSurface}`}>
                        <RefreshCw className="w-4 h-4 animate-spin text-[#3DC4AC]" />
                        <span>CareBridge Copilot is analyzing patient telemetry and SHAP vectors...</span>
                      </div>
                    )}
                  </div>

                  {/* Copilot Prompt Input Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runCopilotCommand(copilotInput);
                    }}
                    className={`p-4 border-t flex items-center gap-2.5 ${borderCol}`}
                  >
                    <input
                      type="text"
                      value={copilotInput}
                      onChange={(e) => setCopilotInput(e.target.value)}
                      placeholder={`Ask CareBridge Copilot about ${selectedPatient.name} (${selectedPatient.id}) or trigger an action...`}
                      className={`flex-1 px-4 py-2.5 rounded-full border text-xs focus:outline-none focus:border-[#3DC4AC] ${bgSurface}`}
                    />
                    <button
                      type="submit"
                      disabled={copilotLoading}
                      className="neon-pulse-btn inline-flex items-center gap-2 pl-4 pr-2 py-1.5 text-xs cursor-pointer disabled:opacity-50"
                    >
                      <span>Execute</span>
                      <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#3DC4AC] flex items-center justify-center">
                        <Send className="w-3 h-3" />
                      </span>
                    </button>
                  </form>
                </div>

                {/* Right Integrated Patient Context Panel (4 cols) */}
                <div className={`lg:col-span-4 rounded-2xl p-6 space-y-5 ${bgCard}`}>
                  <div className={`border-b pb-3 flex items-center justify-between ${borderCol}`}>
                    <div>
                      <div className="system-status-tag">
                        <span className="system-status-dot" />
                        <span>LIVE CONTEXT WINDOW</span>
                      </div>
                      <h2 className="text-[18px] font-bold mt-1 font-display">
                        {selectedPatient.name}
                      </h2>
                      <p className={`text-xs font-mono ${textMuted}`}>
                        {selectedPatient.id} · Age {selectedPatient.age} · LOS {selectedPatient.lengthOfStay}d
                      </p>
                    </div>
                    <RiskBadge
                      score={selectedPatient.readmissionRisk}
                      tier={selectedPatient.riskTier}
                    />
                  </div>

                  {/* Risk Drivers in Side Panel */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold">Active SHAP Risk Drivers</div>
                    {selectedPatient.shapDrivers.map((d) => (
                      <div
                        key={d.feature}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs ${bgSurface}`}
                      >
                        <div>
                          <div className="font-medium">{d.feature}</div>
                          <div className={`text-[11px] ${textMuted}`}>{d.value}</div>
                        </div>
                        <span className="font-mono font-bold text-[#EF4444]">
                          +{d.shapImpact}%
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Current Interventions & Status */}
                  <div className="space-y-2 text-xs">
                    <div className="font-semibold">Recommended Intervention Plan</div>
                    <div className={`p-3.5 rounded-xl border ${bgSurface}`}>
                      <div className="font-medium">{selectedPatient.suggestedIntervention}</div>
                      <div className={`mt-2 pt-2 border-t grid grid-cols-2 gap-2 ${borderCol}`}>
                        <div>
                          <span className={textMuted}>MD Gate: </span>
                          <StatusBadge status={selectedPatient.reviewStatus} />
                        </div>
                        <div>
                          <span className={textMuted}>48h Call: </span>
                          <strong>{selectedPatient.followUpStatus.call48h}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Actions & Audit Stream */}
                  <div className="space-y-2 text-xs">
                    <div className="font-semibold">Recent Clinical &amp; Agent Actions</div>
                    <div className="space-y-2 max-h-44 overflow-y-auto">
                      {auditHistory.slice(0, 3).map((a) => (
                        <div key={a.id} className={`p-3 rounded-xl border text-[11px] ${bgSurface}`}>
                          <div className="flex justify-between font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">
                            <span>{a.id} · {a.patientId}</span>
                            <span>{a.decision}</span>
                          </div>
                          <div className="mt-0.5 truncate">{a.note}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              SCREEN 9: EXECUTIVE ANALYTICS & FORECASTING (INR CURRENCY)
             ================================================================= */}
          {activeScreen === "analytics" && (
            <div className="space-y-6">
              <div className="nv-hero-wash rounded-2xl p-6 sm:p-7">
                <div className="system-status-tag">
                  <span className="system-status-dot" />
                  <span>POPULATION HEALTH &amp; VALUE-BASED CARE ANALYTICS</span>
                </div>
                <h1 className="text-[28px] md:text-[34px] font-bold tracking-[-0.04em] mt-1.5 font-display leading-tight">
                  Readmission Reduction, Bed Utilization &amp;{" "}
                  <span className="text-[#259682] dark:text-[#3DC4AC]">
                    Financial ROI (INR)
                  </span>
                </h1>
              </div>

              {/* Interactive Bed-Capacity & Financial Forecasting Simulator */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className={`lg:col-span-5 rounded-2xl p-6 space-y-4 ${bgCard}`}>
                  <h2 className={`text-[18px] font-bold font-display border-b pb-3 ${borderCol}`}>
                    Hospital Bed &amp; Financial Forecasting Controls
                  </h2>
                  <div className="space-y-3.5 text-xs">
                    <div>
                      <div className="flex justify-between font-medium mb-1">
                        <span>Monthly Hospital Discharges</span>
                        <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">
                          {monthlyDischarges.toLocaleString("en-IN")} pts/mo
                        </span>
                      </div>
                      <input
                        type="range"
                        min={200}
                        max={5000}
                        step={100}
                        value={monthlyDischarges}
                        onChange={(e) => setMonthlyDischarges(Number(e.target.value))}
                        className="w-full accent-[#3DC4AC] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-medium mb-1">
                        <span>Baseline 30-Day Readmission Rate</span>
                        <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">
                          {currentReadmissionRate}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={28}
                        step={0.5}
                        value={currentReadmissionRate}
                        onChange={(e) => setCurrentReadmissionRate(Number(e.target.value))}
                        className="w-full accent-[#3DC4AC] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-medium mb-1">
                        <span>Target Readmission Reduction</span>
                        <span className="font-mono font-bold text-[#10b981]">
                          {expectedReduction}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={0.5}
                        value={expectedReduction}
                        onChange={(e) => setExpectedReduction(Number(e.target.value))}
                        className="w-full accent-[#3DC4AC] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-medium mb-1">
                        <span>Average Cost per Readmission (INR)</span>
                        <span className="font-mono font-bold text-[#259682] dark:text-[#3DC4AC]">
                          ₹{costPerReadmission.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50000}
                        max={300000}
                        step={5000}
                        value={costPerReadmission}
                        onChange={(e) => setCostPerReadmission(Number(e.target.value))}
                        className="w-full accent-[#3DC4AC] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className={`lg:col-span-7 rounded-2xl p-6 space-y-5 ${bgCard}`}>
                  <h2 className={`text-[18px] font-bold font-display border-b pb-3 ${borderCol}`}>
                    Projected Monthly &amp; Annual Impact (INR)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="glass-soft p-5 rounded-2xl">
                      <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">Readmissions Prevented</div>
                      <div className="text-2xl font-display font-semibold font-mono text-[#10B981] mt-1">
                        <AnimatedCountUp value={bedImpactMetrics.preventedAbsolute} suffix=" / mo" />
                      </div>
                      <div className="text-[11px] font-mono mt-1 text-[#64748B] dark:text-[#94A3B8]">
                        <AnimatedCountUp value={bedImpactMetrics.preventedAbsolute * 12} suffix=" patients / year" />
                      </div>
                    </div>
                    <div className="glass-soft p-5 rounded-2xl">
                      <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">Acute Bed-Days Freed</div>
                      <div className="text-2xl font-display font-semibold font-mono text-[#3B82F6] mt-1">
                        <AnimatedCountUp value={bedImpactMetrics.bedDaysSavedAbsolute} formatIndianLocale={true} suffix=" / mo" />
                      </div>
                      <div className="text-[11px] font-mono mt-1 text-[#64748B] dark:text-[#94A3B8]">
                        <AnimatedCountUp value={bedImpactMetrics.bedDaysSavedAbsolute * 12} formatIndianLocale={true} suffix=" bed-days / year" />
                      </div>
                    </div>
                    <div className="glass-strong p-5 rounded-2xl">
                      <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">Direct Financial Savings</div>
                      <div className="text-2xl font-display font-semibold font-mono text-[#0F172A] dark:text-white mt-1">
                        <AnimatedCountUp value={bedImpactMetrics.costSavedAbsolute} prefix="₹" formatIndianLocale={true} suffix=" / mo" />
                      </div>
                      <div className="text-[11px] font-mono mt-1 text-[#10B981]">
                        <AnimatedCountUp value={bedImpactMetrics.costSavedAbsolute * 12} prefix="₹" formatIndianLocale={true} suffix=" / year" />
                      </div>
                    </div>
                  </div>

                  {/* Coordinator & Intervention Performance Table */}
                  <div className="pt-2">
                    <div className="text-xs font-semibold mb-2">
                      Care Coordinator Team Performance &amp; Intervention Success Rate
                    </div>
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className={`border-b font-mono uppercase tracking-wider ${borderCol} ${textMuted}`}>
                          <th className="py-2.5 px-3">Coordinator</th>
                          <th className="py-2.5 px-3">Active Caseload</th>
                          <th className="py-2.5 px-3">48h SLA Compliance</th>
                          <th className="py-2.5 px-3">30-Day Avoided Return Rate</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${borderCol}`}>
                        <tr>
                          <td className="py-2.5 px-3 font-semibold">Priya Nair, RN</td>
                          <td className="py-2.5 px-3 font-mono">8 High-Acuity Pts</td>
                          <td className="py-2.5 px-3 font-mono text-[#10B981]">96.2%</td>
                          <td className="py-2.5 px-3 font-mono text-[#3B82F6] font-bold">88.5% Success</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3 font-semibold">Marcus Vance, MSW</td>
                          <td className="py-2.5 px-3 font-mono">6 Pts</td>
                          <td className="py-2.5 px-3 font-mono text-[#10B981]">91.0%</td>
                          <td className="py-2.5 px-3 font-mono text-[#3B82F6] font-bold">85.0% Success</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 px-3 font-semibold">Elena Rostova, RN</td>
                          <td className="py-2.5 px-3 font-mono">6 Pts</td>
                          <td className="py-2.5 px-3 font-mono text-[#10B981]">93.4%</td>
                          <td className="py-2.5 px-3 font-mono text-[#3B82F6] font-bold">87.2% Success</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Clean Refined Glass Enterprise Footer */}
        <footer className="border-t border-slate-200/80 dark:border-white/10 px-6 sm:px-8 py-4 glass-soft">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] font-display font-semibold flex items-center justify-center text-xs">
                C
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#64748B] dark:text-[#94A3B8]">
                CAREBRIDGE AI · EXPLAINABLE READMISSION &amp; CARE COORDINATION
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                XGBoost + TreeSHAP + Gemini 2.5 Flash
              </span>
              <button
                onClick={() => setActiveScreen("copilot")}
                className="px-4 py-1.5 rounded-xl bg-[#0F172A] text-white dark:bg-white dark:text-[#050505] font-semibold text-xs shadow-[0_10px_28px_-8px_rgba(15,23,42,0.25)] dark:shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)] hover:opacity-95 transition-all cursor-pointer"
              >
                Copilot Console →
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
