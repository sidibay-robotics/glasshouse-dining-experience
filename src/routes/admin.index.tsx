import { useState, useEffect, useMemo, useRef } from "react";
import { useState, useEffect, useMemo } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useSite } from "@/hooks/use-site";
import { supabase } from "@/integrations/supabase/client";
import {
  getAdminAccess,
  listOrders,
  setOrderStatus,
  listReservations,
  setReservationStatus,
  listEnquiries,
  setEnquiryStatus,
  getSettings,
  saveSettings
} from "@/lib/admin.functions";
import type {
  AdminOrder,
  AdminReservation,
  AdminEnquiry,
  AdminSettings
} from "@/lib/admin.types";
import {
  ORDER_LABEL,
  ORDER_NEXT,
  type OrderStatus,
  needsReason,
  type ReservationStatus,
  type EnquiryStatus
} from "@/lib/order-status";
import {
  Search,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Clock,
  Utensils,
  Calendar,
  MessageSquare,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Users,
  Check,
  X,
  Settings,
  Plus,
  Trash2,
  Save
  Save,
  Volume2,
  VolumeX
} from "lucide-react";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw redirect({ to: "/admin/login" });
    }
    const access = await getAdminAccess();
    if (!access) {
      await supabase.auth.signOut();
      throw redirect({ to: "/admin/login" });
    }
  },
  component: AdminDashboard,
});

const STATUS_THEME: Record<OrderStatus, { bg: string; text: string; border: string }> = {
  new: { bg: "bg-amber-500/15", text: "text-amber-400", border: "border-amber-500/30" },
  accepted: { bg: "bg-sky-500/15", text: "text-sky-400", border: "border-sky-500/30" },
  preparing: { bg: "bg-orange-500/15", text: "text-orange-400", border: "border-orange-500/30" },
  ready: { bg: "bg-teal-500/15", text: "text-teal-400", border: "border-teal-500/30" },
  dispatched: { bg: "bg-indigo-500/15", text: "text-indigo-400", border: "border-indigo-500/30" },
  completed: { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/30" },
  rejected: { bg: "bg-rose-500/15", text: "text-rose-400", border: "border-rose-500/30" },
  cancelled: { bg: "bg-zinc-500/15", text: "text-zinc-400", border: "border-zinc-500/30" },
};
// Plays a 2-tone restaurant service bell chime using the browser's Web Audio API
function playOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Tone 1: D5 (587 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.4);

    // Tone 2: A5 (880 Hz, rings higher like a bell)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.15);
    gain2.gain.setValueAtTime(0.3, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.9);
  } catch (err) {
    console.error("Audio chime error:", err);
  }
}

function AdminDashboard() {
  const site = useSite();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "orders" | "reservations" | "enquiries" | "settings"
  >("orders");

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Reservations State
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [resLoading, setResLoading] = useState(false);
  const [resFilter, setResFilter] = useState<"all" | "pending" | "accepted" | "declined">("all");
  const [resSearch, setResSearch] = useState("");
  const [resActionLoading, setResActionLoading] = useState<string | null>(null);

  // Customer Enquiries State
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [enqLoading, setEnqLoading] = useState(false);
  const [enqFilter, setEnqFilter] = useState<"all" | EnquiryStatus>("all");
  const [enqSearch, setEnqSearch] = useState("");
  const [enqActionLoading, setEnqActionLoading] = useState<string | null>(null);
  // Suggested enquiry replies
  const [enquiryDrafts, setEnquiryDrafts] = useState<Record<string, string>>({});
  const [copiedEnquiryId, setCopiedEnquiryId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  // Restaurant Settings State
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsError, setSettingsError] = useState("");
  
// Audio chime state
  const [soundEnabled, setSoundEnabled] = useState(true);
  const previousOrderIdsRef = useRef<Set<string> | null>(null);

    // Load orders from server function
  async function loadOrders(silent = false) {
    if (!silent) setLoading(true);
    setIsRefreshing(true);
    setActionError(null);
    try {
      const data = await listOrders({
        data: {
          status: "all",
          q: "",
          from: "",
          to: "",
        },
      });
      const incoming = data || [];

      // Check if any brand new order arrived while dashboard is running
      if (previousOrderIdsRef.current !== null && soundEnabled) {
        const hasNewIncoming = incoming.some(
          (o) => !previousOrderIdsRef.current!.has(o.id) && o.status === "new"
        );
        if (hasNewIncoming) {
          playOrderChime();
        }
      }
      previousOrderIdsRef.current = new Set(incoming.map((o) => o.id));

      setOrders(incoming);
    } catch (err: any) {
      console.error("Failed to load orders:", err);
      setActionError(err.message || "Could not retrieve orders");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }


  // Load reservations from server
  async function loadReservations(silent = false) {
    if (!silent) setResLoading(true);
    try {
      const data = await listReservations();
      setReservations(data || []);
    } catch (err: any) {
      console.error("Failed to load reservations:", err);
    } finally {
      setResLoading(false);
    }
  }

  // Load customer enquiries
  async function loadEnquiries(silent = false) {
    if (!silent) setEnqLoading(true);
    try {
      const data = await listEnquiries();
      setEnquiries(data || []);
    } catch (err: any) {
      console.error("Failed to load enquiries:", err);
      setActionError(err.message || "Could not retrieve enquiries");
    } finally {
      setEnqLoading(false);
    }
  }

  // Load restaurant settings
  async function loadSettings() {
    setSettingsLoading(true);
    setSettingsError("");

    try {
      const data = await getSettings();
      setSettings(data);
    } catch (err: any) {
      console.error("Failed to load restaurant settings:", err);
      setSettingsError(err.message || "Could not load restaurant settings.");
    } finally {
      setSettingsLoading(false);
    }
  }

  // Update a single settings field
  function updateSetting<K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K]
  ) {
    setSettings((current) => {
      if (!current) return current;
      return { ...current, [key]: value };
    });
    setSettingsMessage("");
    setSettingsError("");
  }

  // Update an operating hours row
  function updateHour(
    index: number,
    field: "days" | "time",
    value: string
  ) {
    setSettings((current) => {
      if (!current) return current;

      const updatedHours = [...current.hours];
      const row = updatedHours[index];
      if (!row) return current;
      updatedHours[index] = field === "days" ? { ...row, days: value } : { ...row, time: value };

      return { ...current, hours: updatedHours };
    });

    setSettingsMessage("");
    setSettingsError("");
  }

  // Add a new address line
  function addAddressLine() {
    setSettings((current) => {
      if (!current || current.addressLines.length >= 6) return current;

      return {
        ...current,
        addressLines: [...current.addressLines, ""],
      };
    });
  }

  // Remove an address line
  function removeAddressLine(index: number) {
    setSettings((current) => {
      if (!current) return current;

      return {
        ...current,
        addressLines: current.addressLines.filter((_, i) => i !== index),
      };
    });
  }

  // Add an operating hours row
  function addHour() {
    setSettings((current) => {
      if (!current || current.hours.length >= 14) return current;

      return {
        ...current,
        hours: [...current.hours, { days: "", time: "" }],
      };
    });
  }

  // Remove an operating hours row
  function removeHour(index: number) {
    setSettings((current) => {
      if (!current) return current;

      return {
        ...current,
        hours: current.hours.filter((_, i) => i !== index),
      };
    });
  }

  // Save restaurant settings
  async function handleSaveSettings() {
    if (!settings) return;

    setSettingsSaving(true);
    setSettingsMessage("");
    setSettingsError("");

    try {
      const result = await saveSettings({
        data: {
          name: settings.name,
          contactEmail: settings.contactEmail,
          contactPhone: settings.contactPhone,
          addressLines: settings.addressLines,
          hours: settings.hours,
          deliveryInfo: settings.deliveryInfo,
          collectionInfo: settings.collectionInfo,
          notificationEmail: settings.notificationEmail,
          whatsappNumber: settings.whatsappNumber,
        },
      });

      if (result.ok) {
        // Reload saved data, then display the success message.
        const updatedSettings = await getSettings();
        setSettings(updatedSettings);
        // Reload the details every page shows, so the new name and contact details appear straight away.
        await router.invalidate();
        setSettingsMessage("Restaurant settings saved successfully.");
      } else {
        setSettingsError(result.error || "Could not save restaurant settings.");
      }
    } catch (err: any) {
      console.error("Failed to save restaurant settings:", err);
      setSettingsError(err.message || "An error occurred while saving settings.");
    } finally {
      setSettingsSaving(false);
    }
  }

  // Handle Reservation status updates
  async function handleReservationStatus(res: AdminReservation, nextStatus: ReservationStatus) {
    setResActionLoading(res.id);
    setActionError(null);
    try {
      const resResult = await setReservationStatus({
        data: {
          id: res.id,
          from: res.status,
          to: nextStatus,
        },
      });
      if (resResult.ok) {
        setReservations((prev) =>
          prev.map((r) => (r.id === res.id ? { ...r, status: nextStatus } : r))
        );
      } else {
        setActionError(resResult.error);
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to update reservation");
    } finally {
      setResActionLoading(null);
    }
  }

  // Handle customer enquiry status updates
  async function handleEnquiryStatus(enquiry: AdminEnquiry, nextStatus: EnquiryStatus) {
    setEnqActionLoading(enquiry.id);
    setActionError(null);
    try {
      const result = await setEnquiryStatus({
        data: {
          id: enquiry.id,
          from: enquiry.status,
          to: nextStatus,
        },
      });

      if (result.ok) {
        setEnquiries((prev) =>
          prev.map((item) => item.id === enquiry.id ? { ...item, status: nextStatus } : item)
        );
      } else {
        setActionError(result.error);
        await loadEnquiries(true);
      }
    } catch (err: any) {
      console.error("Failed to update enquiry:", err);
      setActionError(err.message || "Failed to update enquiry");
      await loadEnquiries(true);
    } finally {
      setEnqActionLoading(null);
    }
  }
  // Generate a suggested reply based on the enquiry details.
  function generateEnquiryDraft(enquiry: AdminEnquiry) {
  const name = enquiry.customerName?.trim() || "there";
  const kind = enquiry.kind.toLowerCase().replace(/[_-]/g, " ");

  const isReservation =
    kind.includes("reservation") || kind.includes("booking");

  const isEvent =
    kind.includes("event") ||
    kind.includes("birthday") ||
    kind.includes("private");

  const isCatering = kind.includes("catering");

  let reply = `Hello ${name},

Thank you for contacting ${site.name}. We appreciate your interest in our restaurant.

`;

  if (isReservation) {
    reply += `We would be delighted to assist with your reservation.`;

    if (enquiry.eventDate) {
      reply += ` We have noted your preferred date of ${enquiry.eventDate}.`;
    }

    if (enquiry.guests !== null) {
      reply += ` We have also noted your party size of ${enquiry.guests} ${
        enquiry.guests === 1 ? "guest" : "guests"
      }.`;
    }

    reply += ` Our team will review the details and get back to you regarding availability.`;
  } else if (isEvent) {
    reply += `We would be delighted to discuss your event with you.`;

    if (enquiry.eventDate) {
      reply += ` We have noted your proposed date of ${enquiry.eventDate}.`;
    }

    if (enquiry.guests !== null) {
      reply += ` We have noted that you are expecting ${enquiry.guests} ${
        enquiry.guests === 1 ? "guest" : "guests"
      }.`;
    }

    reply += ` Our team will review your requirements and contact you to discuss the arrangements.`;
  } else if (isCatering) {
    reply += `Thank you for considering ${site.name} for your catering needs. We would be happy to learn more about your event, preferred menu and expected number of guests so our team can assist you.`;
  } else {
    reply += `Thank you for getting in touch. We have received your enquiry and our team will review your message and get back to you as soon as possible.`;
  }

  reply += `

If you have any additional information or questions, please feel free to share them with us.

Kind regards,
${site.name} Team`;

  setEnquiryDrafts((previous) => ({
    ...previous,
    [enquiry.id]: reply,
  }));

  setCopiedEnquiryId(null);
  setCopyError(null);
}

// Copy an edited reply to the clipboard.
async function copyEnquiryDraft(enquiryId: string) {
  const draft = enquiryDrafts[enquiryId];

  if (!draft?.trim()) return;

  try {
    await navigator.clipboard.writeText(draft);
    setCopiedEnquiryId(enquiryId);
    setCopyError(null);
  } catch (error) {
    console.error("Could not copy enquiry reply:", error);
    setCopiedEnquiryId(null);
    setCopyError(enquiryId);
  }
}
  // Initial load + periodic poll every 20 seconds
  useEffect(() => {
    loadOrders();
    loadReservations(true);
    loadEnquiries();

    const interval = setInterval(() => {
      loadOrders(true);
      loadReservations(true);
      loadEnquiries(true);
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  // Update order status with kitchen workflow rules
  async function handleStatusChange(order: AdminOrder, to: OrderStatus) {
    let reason = "";
    if (needsReason(to)) {
      const entered = window.prompt(`Reason for marking order as ${ORDER_LABEL[to]}:`, "Kitchen request");
      if (entered === null) return;
      if (entered.trim().length < 3) {
        alert("A brief reason (at least 3 characters) is required.");
        return;
      }
      reason = entered.trim();
    }

    setActionInProgress(order.id);
    setActionError(null);
    try {
      const res = await setOrderStatus({
        data: {
          id: order.id,
          from: order.status,
          to,
          reason,
        },
      });

      if (!res.ok) {
        alert(res.error || "Failed to update order status");
      } else {
        await loadOrders(true);
      }
    } catch (err: any) {
      console.error("Error setting order status:", err);
      alert(err.message || "Failed to update status");
    } finally {
      setActionInProgress(null);
    }
  }

  function toggleExpand(id: string) {
    setExpandedOrders((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  // Filter & Search logic
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        o.reference.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  const newOrdersCount = orders.filter((o) => o.status === "new").length;

  const pendingResCount = reservations.filter((r) => r.status === "pending").length;
  const newEnquiriesCount = enquiries.filter((item) => item.status === "new").length;

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      const matchesFilter = resFilter === "all" || r.status === resFilter;
      const q = resSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.reference.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.date.includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [reservations, resFilter, resSearch]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesFilter = enqFilter === "all" || item.status === enqFilter;
      const q = enqSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.customerName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [enquiries, enqFilter, enqSearch]);

  return (
    <main className="min-h-screen bg-[#101713] text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#101713]/90 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-[0.3em] text-[#c5a77a]">{site.name}</span>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </div>
            <h1 className="mt-0.5 text-lg font-serif">Management Portal</h1>
          </div>
        </div>

               <div className="flex items-center gap-3">
          {/* Sound Alert Toggle Button */}
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playOrderChime();
            }}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              soundEnabled
                ? "border-[#c5a77a]/50 bg-[#c5a77a]/15 text-[#c5a77a] hover:bg-[#c5a77a]/25 shadow-sm"
                : "border-white/10 bg-white/5 text-white/40 hover:bg-white/10"
            }`}
            title={soundEnabled ? "Order sound alerts active (click to mute)" : "Order sound alerts muted (click to enable)"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#c5a77a] animate-pulse" />
                <span>Alerts ON</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-white/40" />
                <span>Alerts OFF</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (activeTab === "reservations") loadReservations();
              else if (activeTab === "enquiries") loadEnquiries();
              else if (activeTab === "settings") loadSettings();
              else loadOrders();
            }}
            disabled={isRefreshing || resLoading || enqLoading || settingsLoading || settingsSaving}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 disabled:opacity-50 transition"
            title="Refresh feed"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${
              isRefreshing || resLoading || enqLoading || settingsLoading
                ? "animate-spin text-[#c5a77a]"
                : ""
            }`} />
            Refresh
          </button>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === "orders"
                ? "bg-[#c5a77a] text-black shadow-sm"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Utensils className="h-4 w-4" />
            Orders
            {newOrdersCount > 0 && (
              <span className={`ml-1 rounded-full px-2 py-0.2 text-[11px] font-bold ${activeTab === "orders" ? "bg-black text-[#c5a77a]" : "bg-amber-400 text-black"}`}>
                {newOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab("reservations");
              loadReservations();
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === "reservations"
                ? "bg-[#c5a77a] text-black shadow-sm"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Calendar className="h-4 w-4" />
            Reservations
            {pendingResCount > 0 && (
              <span className={`ml-1 rounded-full px-2 py-0.2 text-[11px] font-bold ${
                activeTab === "reservations" ? "bg-black text-[#c5a77a]" : "bg-amber-400 text-black"
              }`}>
                {pendingResCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab("enquiries");
              loadEnquiries();
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === "enquiries"
                ? "bg-[#c5a77a] text-black shadow-sm"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Enquiries
            {newEnquiriesCount > 0 && (
              <span className={`ml-1 rounded-full px-2 py-0.2 text-[11px] font-bold ${
                activeTab === "enquiries" ? "bg-black text-[#c5a77a]" : "bg-amber-400 text-black"
              }`}>
                {newEnquiriesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab("settings");
              if (!settings) loadSettings();
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === "settings"
                ? "bg-[#c5a77a] text-black shadow-sm"
                : "text-white/60 hover:text-white hover:bg-white/5"
            }`}
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>

        {/* Action Error Banner */}
        {actionError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* TAB 1: LIVE ORDERS */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search reference (AUR-...), name, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#19221c] py-2 pl-10 pr-4 text-xs text-white placeholder-white/40 focus:border-[#c5a77a] focus:outline-none transition"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "new", label: "New" },
                  { id: "accepted", label: "Accepted" },
                  { id: "preparing", label: "Preparing" },
                  { id: "ready", label: "Ready" },
                  { id: "completed", label: "Completed" },
                  { id: "cancelled", label: "Cancelled" },
                ].map((pill) => (
                  <button
                    key={pill.id}
                    onClick={() => setStatusFilter(pill.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      statusFilter === pill.id
                        ? "bg-white/20 text-white font-semibold"
                        : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/40">
                <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#c5a77a] mb-2" />
                Loading live kitchen orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/40">
                No orders match your filter criteria.
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrders[order.id] ?? true;
                  const statusStyle = STATUS_THEME[order.status] || STATUS_THEME.new;
                  const allowedNext = ORDER_NEXT[order.status] || [];
                  const isBusy = actionInProgress === order.id;

                  return (
                    <article
                      key={order.id}
                      className="rounded-xl border border-white/10 bg-[#19221c] p-5 shadow-lg transition hover:border-white/20"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-base font-semibold text-[#c5a77a]">
                            {order.reference}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider border ${
                              order.mode === "delivery"
                                ? "bg-teal-500/10 text-teal-300 border-teal-500/30"
                                : "bg-purple-500/10 text-purple-300 border-purple-500/30"
                            }`}
                          >
                            {order.mode}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-white/40">
                            <Clock className="h-3 w-3" />
                            {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            <span className="hidden sm:inline">({new Date(order.createdAt).toLocaleDateString()})</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                            {ORDER_LABEL[order.status]}
                          </span>

                          <button
                            onClick={() => toggleExpand(order.id)}
                            className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white transition"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/80">
                        <span className="font-medium text-white">{order.customerName}</span>
                        <a href={`tel:${order.phone}`} className="flex items-center gap-1.5 hover:text-[#c5a77a] transition">
                          <Phone className="h-3 w-3 text-white/40" />
                          {order.phone}
                        </a>
                        <a href={`mailto:${order.email}`} className="flex items-center gap-1.5 hover:text-[#c5a77a] transition">
                          <Mail className="h-3 w-3 text-white/40" />
                          {order.email}
                        </a>
                        {order.address && (
                          <div className="flex items-center gap-1.5 text-white/70">
                            <MapPin className="h-3 w-3 text-white/40" />
                            <span>{order.address}</span>
                          </div>
                        )}
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-3 border-t border-white/5 space-y-4">
                          <div className="rounded-lg bg-black/30 p-3 space-y-2">
                            <p className="text-[11px] uppercase tracking-wider text-white/40 font-medium">Order Items</p>
                            <div className="divide-y divide-white/5">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex items-start justify-between py-2 text-xs">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="rounded bg-[#c5a77a]/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#c5a77a]">
                                        {item.quantity}x
                                      </span>
                                      <span className="font-medium text-white">{item.name}</span>
                                    </div>
                                    {item.options && item.options.length > 0 && (
                                      <p className="text-[11px] text-white/50 pl-7">
                                        Options: {item.options.join(", ")}
                                      </p>
                                    )}
                                    {item.note && (
                                      <p className="text-[11px] italic text-amber-300/80 pl-7">
                                        Note: "{item.note}"
                                      </p>
                                    )}
                                  </div>
                                  <span className="font-mono text-white/80">
                                    ${(item.line_cents / 100).toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {order.notes && (
                            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
                              <span className="font-semibold block mb-0.5">Special Instructions:</span>
                              "{order.notes}"
                            </div>
                          )}

                          {order.statusReason && (
                            <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-300">
                              <span className="font-semibold block mb-0.5">Status Note:</span>
                              {order.statusReason}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <div className="text-xs text-white/60 space-x-3">
                              <span>Subtotal: ${(order.subtotalCents / 100).toFixed(2)}</span>
                              {order.deliveryFeeCents > 0 && (
                                <span>Delivery: ${(order.deliveryFeeCents / 100).toFixed(2)}</span>
                              )}
                              <span>Tax: ${(order.taxCents / 100).toFixed(2)}</span>
                              <span className="font-serif text-base font-semibold text-[#c5a77a] pl-2">
                                Total: ${(order.totalCents / 100).toFixed(2)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {allowedNext.includes("accepted") && (
                                <button
                                  onClick={() => handleStatusChange(order, "accepted")}
                                  disabled={isBusy}
                                  className="rounded-lg bg-[#c5a77a] px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-[#d6ba8e] disabled:opacity-50 transition"
                                >
                                  Accept Order
                                </button>
                              )}

                              {allowedNext.includes("preparing") && (
                                <button
                                  onClick={() => handleStatusChange(order, "preparing")}
                                  disabled={isBusy}
                                  className="rounded-lg bg-orange-500/90 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-50 transition"
                                >
                                  Start Preparing
                                </button>
                              )}

                              {allowedNext.includes("ready") && (
                                <button
                                  onClick={() => handleStatusChange(order, "ready")}
                                  disabled={isBusy}
                                  className="rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-50 transition"
                                >
                                  Mark Ready
                                </button>
                              )}

                              {allowedNext.includes("dispatched") && (
                                <button
                                  onClick={() => handleStatusChange(order, "dispatched")}
                                  disabled={isBusy}
                                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
                                >
                                  Mark Dispatched
                                </button>
                              )}

                              {allowedNext.includes("completed") && (
                                <button
                                  onClick={() => handleStatusChange(order, "completed")}
                                  disabled={isBusy}
                                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition"
                                >
                                  Complete Order
                                </button>
                              )}

                              {allowedNext.includes("rejected") && (
                                <button
                                  onClick={() => handleStatusChange(order, "rejected")}
                                  disabled={isBusy}
                                  className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition"
                                >
                                  Reject
                                </button>
                              )}

                              {allowedNext.includes("cancelled") && (
                                <button
                                  onClick={() => handleStatusChange(order, "cancelled")}
                                  disabled={isBusy}
                                  className="rounded-lg border border-white/20 px-3 py-1.5 text-xs text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-50 transition"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RESERVATIONS DESK */}
        {activeTab === "reservations" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(["all", "pending", "accepted", "declined"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setResFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                      resFilter === st
                        ? "bg-white text-black font-semibold"
                        : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {st === "all" ? "All Bookings" : st === "accepted" ? "Confirmed" : st}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-white/40" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Search guest, date, phone..."
                  className="w-full sm:w-64 rounded-lg border border-white/10 bg-white/5 py-1.5 pl-9 pr-3 text-xs text-white placeholder-white/40 focus:border-[#c5a77a] focus:outline-none"
                />
              </div>
            </div>

            {resLoading && reservations.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/50">
                Loading reservations...
              </div>
            ) : filteredReservations.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center">
                <Calendar className="mx-auto h-8 w-8 text-white/30 mb-3" />
                <p className="text-sm text-white/60">No reservations found.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredReservations.map((res) => {
                  const isPending = res.status === "pending";
                  const isAccepted = res.status === "accepted";
                  const isDeclined = res.status === "declined";

                  return (
                    <article
                      key={res.id}
                      className="rounded-xl border border-white/10 bg-[#19221c] p-5 flex flex-col justify-between gap-4 transition hover:border-white/20"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                          <span className="font-mono text-xs font-semibold text-[#c5a77a]">
                            {res.reference}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                              isPending
                                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                : isAccepted
                                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                            }`}
                          >
                            {isAccepted ? "Confirmed" : isDeclined ? "Declined" : "Pending Approval"}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                          <div className="flex items-center gap-2 text-white/90">
                            <Calendar className="h-3.5 w-3.5 text-[#c5a77a]" />
                            <span className="font-medium">{res.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-white/90">
                            <Clock className="h-3.5 w-3.5 text-[#c5a77a]" />
                            <span>{res.time}</span>
                          </div>
                          <div className="flex items-center gap-2 text-white/80">
                            <Users className="h-3.5 w-3.5 text-white/50" />
                            <span>{res.guests} {res.guests === 1 ? "Guest" : "Guests"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-white/80 capitalize">
                            <Utensils className="h-3.5 w-3.5 text-white/50" />
                            <span>{res.seating} seating</span>
                          </div>
                        </div>

                        <div className="mt-4 rounded-lg bg-black/25 p-3 text-xs space-y-1.5">
                          <p className="font-medium text-white">{res.customerName}</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/60">
                            <a href={`tel:${res.phone}`} className="flex items-center gap-1.5 hover:text-[#c5a77a]">
                              <Phone className="h-3 w-3" />
                              {res.phone}
                            </a>
                            <a href={`mailto:${res.email}`} className="flex items-center gap-1.5 hover:text-[#c5a77a]">
                              <Mail className="h-3 w-3" />
                              {res.email}
                            </a>
                          </div>

                          {res.requests && (
                            <div className="mt-2 pt-2 border-t border-white/5 text-[11px] text-[#c5a77a]/90">
                              <span className="font-semibold text-white/50">Note: </span>
                              "{res.requests}"
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-end gap-2">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleReservationStatus(res, "declined")}
                              disabled={resActionLoading === res.id}
                              className="flex items-center gap-1 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10 disabled:opacity-50 transition"
                            >
                              <X className="h-3.5 w-3.5" />
                              Decline
                            </button>
                            <button
                              onClick={() => handleReservationStatus(res, "accepted")}
                              disabled={resActionLoading === res.id}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-emerald-400 disabled:opacity-50 transition"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Confirm Booking
                            </button>
                          </>
                        )}

                        {isAccepted && (
                          <button
                            onClick={() => handleReservationStatus(res, "declined")}
                            disabled={resActionLoading === res.id}
                            className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-white/50 hover:text-rose-300 hover:border-rose-500/30 transition"
                          >
                            Cancel / Decline
                          </button>
                        )}

                        {isDeclined && (
                          <button
                            onClick={() => handleReservationStatus(res, "accepted")}
                            disabled={resActionLoading === res.id}
                            className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-white/50 hover:text-emerald-300 hover:border-emerald-500/30 transition"
                          >
                            Re-accept
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMER ENQUIRIES */}
        {activeTab === "enquiries" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(["all", "new", "read", "handled"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setEnqFilter(status)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      enqFilter === status
                        ? "bg-white text-black font-semibold"
                        : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {status === "all" ? "All Enquiries" : status === "new" ? "New" : status === "read" ? "In Progress" : "Closed"}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-white/40" />
                <input
                  type="text"
                  value={enqSearch}
                  onChange={(event) => setEnqSearch(event.target.value)}
                  placeholder="Search name, contact, category..."
                  className="w-full sm:w-72 rounded-lg border border-white/10 bg-white/5 py-1.5 pl-9 pr-3 text-xs text-white placeholder-white/40 focus:border-[#c5a77a] focus:outline-none"
                />
              </div>
            </div>

            {enqLoading && enquiries.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/50">
                Loading customer enquiries...
              </div>
            ) : filteredEnquiries.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-white/30 mb-3" />
                <p className="text-sm text-white/60">No customer enquiries found.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredEnquiries.map((enquiry) => {
                  const isNew = enquiry.status === "new";
                  const isInProgress = enquiry.status === "read";
                  const isBusy = enqActionLoading === enquiry.id;

                  return (
                    <article
                      key={enquiry.id}
                      className="rounded-xl border border-white/10 bg-[#19221c] p-5 flex flex-col justify-between gap-4 transition hover:border-white/20"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                          <div className="min-w-0">
                            <p className="font-medium text-white">{enquiry.customerName}</p>
                            <p className="mt-1 text-[11px] text-white/40">
                              Received {new Date(enquiry.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                            isNew
                              ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                              : isInProgress
                              ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
                              : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          }`}>
                            {isNew ? "New" : isInProgress ? "In Progress / Contacted" : "Closed"}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded-md bg-[#c5a77a]/10 px-2.5 py-1 font-medium capitalize text-[#c5a77a]">
                            {enquiry.kind.replace(/[_-]/g, " ")}
                          </span>
                          {enquiry.eventDate && (
                            <span className="flex items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 text-white/70">
                              <Calendar className="h-3 w-3" />
                              {enquiry.eventDate}
                            </span>
                          )}
                          {enquiry.guests !== null && (
                            <span className="flex items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 text-white/70">
                              <Users className="h-3 w-3" />
                              {enquiry.guests} {enquiry.guests === 1 ? "Guest" : "Guests"}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 rounded-lg bg-black/25 p-3 text-xs">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-white/60">
                            {enquiry.email && (
                              <a href={`mailto:${enquiry.email}`} className="flex items-center gap-1.5 hover:text-[#c5a77a]">
                                <Mail className="h-3 w-3" />
                                {enquiry.email}
                              </a>
                            )}
                            {enquiry.phone && (
                              <a href={`tel:${enquiry.phone}`} className="flex items-center gap-1.5 hover:text-[#c5a77a]">
                                <Phone className="h-3 w-3" />
                                {enquiry.phone}
                              </a>
                            )}
                          </div>
                         <div className="mt-3 border-t border-white/5 pt-3 text-sm leading-relaxed text-white/80 whitespace-pre-wrap">
                            {enquiry.message}
                          </div>
{/* Suggested Reply */}
<div className="mt-4 rounded-xl border border-[#c5a77a]/20 bg-[#c5a77a]/5 p-4 space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div>
      <h4 className="text-sm font-semibold text-[#c5a77a]">
        Suggested Reply
      </h4>
      <p className="mt-1 text-[11px] text-white/40">
        Generate an editable response for this customer.
      </p>
    </div>

    <button
      type="button"
      onClick={() => generateEnquiryDraft(enquiry)}
      className="rounded-lg bg-[#c5a77a] px-3 py-2 text-xs font-semibold text-black hover:bg-[#d6ba8e] transition"
    >
      {enquiryDrafts[enquiry.id] ? "Regenerate Draft" : "Generate Draft"}
    </button>
  </div>

  {enquiryDrafts[enquiry.id] !== undefined && (
    <div className="space-y-3">
      <textarea
        value={enquiryDrafts[enquiry.id]}
        onChange={(event) => {
          setEnquiryDrafts((previous) => ({
            ...previous,
            [enquiry.id]: event.target.value,
          }));
          setCopiedEnquiryId(null);
          setCopyError(null);
        }}
        rows={10}
        maxLength={3000}
        placeholder="Your suggested reply will appear here..."
        className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-white placeholder-white/30 outline-none focus:border-[#c5a77a] resize-y"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] text-white/40">
          {(enquiryDrafts[enquiry.id] ?? "").length}/3000 characters
        </span>

        <button
          type="button"
          onClick={() => copyEnquiryDraft(enquiry.id)}
          disabled={!(enquiryDrafts[enquiry.id] ?? "").trim()}
          className="flex items-center gap-2 rounded-lg border border-[#c5a77a]/30 px-3 py-2 text-xs font-medium text-[#c5a77a] hover:bg-[#c5a77a]/10 disabled:opacity-40 transition"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          {copiedEnquiryId === enquiry.id ? "Copied!" : "Copy Reply"}
        </button>
      </div>

      {copiedEnquiryId === enquiry.id && (
        <p className="text-xs text-emerald-400">
          Reply copied successfully. You can now paste it into your email or WhatsApp.
        </p>
      )}

      {copyError === enquiry.id && (
        <p className="text-xs text-rose-300">
          Could not access the clipboard. Please select and copy the reply manually.
        </p>
      )}

      <p className="text-[10px] text-white/40">
        Draft only. Review and approve the reply before sending it to the customer.
      </p>
    </div>
  )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-3">
                        {isNew && (
                          <button
                            onClick={() => handleEnquiryStatus(enquiry, "read")}
                            disabled={isBusy}
                            className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-sky-400 disabled:opacity-50 transition"
                          >
                            {isBusy ? "Updating..." : "Mark In Progress"}
                          </button>
                        )}
                        {(isNew || isInProgress) && (
                          <button
                            onClick={() => handleEnquiryStatus(enquiry, "handled")}
                            disabled={isBusy}
                            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-emerald-400 disabled:opacity-50 transition"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {isBusy ? "Updating..." : "Close Enquiry"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: RESTAURANT SETTINGS */}
        {activeTab === "settings" && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="text-xl font-serif text-white">Restaurant Settings</h2>
              <p className="mt-1 text-sm text-white/50">
                Manage the restaurant's public contact information, opening hours and notification destinations.
              </p>
            </div>

            {settingsLoading && !settings ? (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/50">
                <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-[#c5a77a]" />
                Loading restaurant settings...
              </div>
            ) : settingsError && !settings ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5">
                <p className="text-sm text-rose-300">{settingsError}</p>
                <button
                  onClick={loadSettings}
                  className="mt-3 rounded-lg bg-white/10 px-4 py-2 text-xs text-white hover:bg-white/15"
                >
                  Try Again
                </button>
              </div>
            ) : settings ? (
              <div className="space-y-6">
                {/* Restaurant identity */}
                <section className="rounded-xl border border-white/10 bg-[#19221c] p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#c5a77a]/10 p-2">
                      <Utensils className="h-5 w-5 text-[#c5a77a]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">Restaurant Information</h3>
                      <p className="text-xs text-white/40">Basic business identity and contact details.</p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="mb-1.5 block text-xs text-white/60">Restaurant Name</span>
                      <input
                        value={settings.name}
                        onChange={(e) => updateSetting("name", e.target.value)}
                        maxLength={60}
                        placeholder="AURELLE"
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-2 text-xs text-white/60">
                        <Mail className="h-3.5 w-3.5" /> Contact Email
                      </span>
                      <input
                        type="email"
                        value={settings.contactEmail}
                        onChange={(e) => updateSetting("contactEmail", e.target.value)}
                        placeholder="hello@restaurant.com"
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-2 text-xs text-white/60">
                        <Phone className="h-3.5 w-3.5" /> Contact Phone
                      </span>
                      <input
                        value={settings.contactPhone}
                        onChange={(e) => updateSetting("contactPhone", e.target.value)}
                        maxLength={40}
                        placeholder="+1 000 000 0000"
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                    </label>
                  </div>
                </section>

                {/* Address */}
                <section className="rounded-xl border border-white/10 bg-[#19221c] p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#c5a77a]/10 p-2">
                      <MapPin className="h-5 w-5 text-[#c5a77a]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">Restaurant Address</h3>
                      <p className="text-xs text-white/40">Add the address lines shown on the public website.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {settings.addressLines.map((line, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          value={line}
                          onChange={(e) => {
                            const updated = [...settings.addressLines];
                            updated[index] = e.target.value;
                            updateSetting("addressLines", updated);
                          }}
                          maxLength={120}
                          placeholder={`Address line ${index + 1}`}
                          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                        />
                        <button
                          type="button"
                          onClick={() => removeAddressLine(index)}
                          className="rounded-lg border border-rose-500/20 px-3 text-rose-300 hover:bg-rose-500/10"
                          title="Remove address line"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    {settings.addressLines.length < 6 && (
                      <button
                        type="button"
                        onClick={addAddressLine}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Address Line
                      </button>
                    )}
                  </div>
                </section>

                {/* Opening hours */}
                <section className="rounded-xl border border-white/10 bg-[#19221c] p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#c5a77a]/10 p-2">
                      <Clock className="h-5 w-5 text-[#c5a77a]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">Operating Hours</h3>
                      <p className="text-xs text-white/40">Set the days and times the restaurant operates.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {settings.hours.map((hour, index) => (
                      <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                        <input
                          value={hour.days}
                          onChange={(e) => updateHour(index, "days", e.target.value)}
                          maxLength={60}
                          placeholder="e.g. Monday – Friday"
                          className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                        />
                        <input
                          value={hour.time}
                          onChange={(e) => updateHour(index, "time", e.target.value)}
                          maxLength={60}
                          placeholder="e.g. 9:00 AM – 10:00 PM"
                          className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                        />
                        <button
                          type="button"
                          onClick={() => removeHour(index)}
                          className="rounded-lg border border-rose-500/20 px-3 py-2 text-rose-300 hover:bg-rose-500/10"
                          title="Remove hours row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    {settings.hours.length < 14 && (
                      <button
                        type="button"
                        onClick={addHour}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Operating Hours
                      </button>
                    )}
                  </div>
                </section>

                {/* Delivery and collection */}
                <section className="rounded-xl border border-white/10 bg-[#19221c] p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#c5a77a]/10 p-2">
                      <MessageSquare className="h-5 w-5 text-[#c5a77a]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">Delivery & Collection</h3>
                      <p className="text-xs text-white/40">Information customers should see before placing orders.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-xs text-white/60">Delivery Information</span>
                      <textarea
                        value={settings.deliveryInfo}
                        onChange={(e) => updateSetting("deliveryInfo", e.target.value)}
                        maxLength={400}
                        rows={4}
                        placeholder="Enter delivery areas, estimated times and other delivery information..."
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                      <span className="mt-1 block text-right text-[10px] text-white/30">
                        {settings.deliveryInfo.length}/400
                      </span>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs text-white/60">Collection Information</span>
                      <textarea
                        value={settings.collectionInfo}
                        onChange={(e) => updateSetting("collectionInfo", e.target.value)}
                        maxLength={400}
                        rows={4}
                        placeholder="Enter collection instructions and pickup information..."
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                      <span className="mt-1 block text-right text-[10px] text-white/30">
                        {settings.collectionInfo.length}/400
                      </span>
                    </label>
                  </div>
                </section>

                {/* Notifications */}
                <section className="rounded-xl border border-white/10 bg-[#19221c] p-5 sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-[#c5a77a]/10 p-2">
                      <Mail className="h-5 w-5 text-[#c5a77a]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">Notification Destinations</h3>
                      <p className="text-xs text-white/40">Choose where restaurant notifications should be directed.</p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs text-white/60">Notification Email</span>
                      <input
                        type="email"
                        value={settings.notificationEmail}
                        onChange={(e) => updateSetting("notificationEmail", e.target.value)}
                        placeholder="orders@restaurant.com"
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-xs text-white/60">WhatsApp Number</span>
                      <input
                        value={settings.whatsappNumber}
                        onChange={(e) => updateSetting("whatsappNumber", e.target.value)}
                        maxLength={24}
                        placeholder="+1234567890"
                        className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#c5a77a]"
                      />
                      <span className="mt-1 block text-[10px] text-white/30">
                        Include the country code.
                      </span>
                    </label>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white">Email Notifications</span>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          settings.channels.email.ready
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}>
                          {settings.channels.email.ready ? "Connected" : "Not Connected"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/40">
                        {settings.channels.email.ready
                          ? "Email notification channel is ready."
                          : settings.channels.email.missing || "Email delivery is not configured yet."}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white">WhatsApp Notifications</span>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          settings.channels.whatsapp.ready
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}>
                          {settings.channels.whatsapp.ready ? "Connected" : "Not Connected"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/40">
                        {settings.channels.whatsapp.ready
                          ? "WhatsApp notification channel is ready."
                          : settings.channels.whatsapp.missing || "WhatsApp delivery is not configured yet."}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Save area */}
                <div className="rounded-xl border border-white/10 bg-[#19221c] p-5">
                  {settingsError && (
                    <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {settingsError}
                    </div>
                  )}

                  {settingsMessage && (
                    <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {settingsMessage}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-white/40">
                      Save your changes to update the restaurant settings record.
                    </p>
                    <button
                      onClick={handleSaveSettings}
                      disabled={settingsSaving || settingsLoading}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#c5a77a] px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#d6ba8e] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {settingsSaving ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Saving Settings...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save Restaurant Settings
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#19221c] p-12 text-center text-sm text-white/50">
                Restaurant settings have not loaded.
                <button
                  onClick={loadSettings}
                  className="ml-2 text-[#c5a77a] underline"
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
