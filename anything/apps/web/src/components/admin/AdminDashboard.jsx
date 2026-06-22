import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "motion/react";
import {
  Shield,
  LogOut,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  Search,
  Settings,
  Bell,
  LayoutDashboard,
  RefreshCw,
  Download,
} from "lucide-react";
import { useStore } from "@/utils/store";
import { toast, Toaster } from "sonner";
import { clearSession } from "@/utils/adminAuth";
import { getRegistrations, saveRegistrations } from "@/utils/registrations";
import { StatCard } from "./StatCard";
import { RegCard } from "./RegCard";
import { QuickAccessGrid } from "./QuickAccessGrid";
import { TeachersTab } from "./TeachersTab";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { PortalSettingsTab } from "./PortalSettingsTab";

export function AdminDashboard({ onLogout }) {
  const { students, attendance, payments, addStudent, fetchData } = useStore();
  const [regs, setRegs] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending");
  const [filterType, setFilterType] = useState("all");
  const [showChangePass, setShowChangePass] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const loadRegs = useCallback(() => {
    setRegs(getRegistrations());
  }, []);

  useEffect(() => {
    loadRegs();
    fetchData();
  }, []);

  // ── Approve ────────────────────────────────────────────────────────────────
  const handleApprove = async (reg) => {
    try {
      // Add to students store
      await addStudent({
        name: reg.name,
        phone: reg.phone || "",
        parentPhone: reg.parentPhone || "",
        grade: reg.grade || "",
        group: reg.preferredGroup || "",
        price: "",
        sessionPackage: "8",
        notes:
          `مسجَّل من المنصة الإلكترونية — ${new Date().toLocaleDateString("ar-EG")}. ${reg.notes || ""}`.trim(),
        type: reg.type,
      });

      // Update registration status
      const updated = getRegistrations().map((r) =>
        r.id === reg.id
          ? { ...r, status: "approved", approvedAt: new Date().toISOString() }
          : r,
      );
      saveRegistrations(updated);
      setRegs(updated);
      toast.success(`✅ تم قبول ${reg.name} وإضافته للطلاب`);
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ أثناء الإضافة");
    }
  };

  // ── Reject ─────────────────────────────────────────────────────────────────
  const handleReject = (reg) => {
    const updated = getRegistrations().map((r) =>
      r.id === reg.id
        ? { ...r, status: "rejected", rejectedAt: new Date().toISOString() }
        : r,
    );
    saveRegistrations(updated);
    setRegs(updated);
    toast.info(`تم رفض طلب ${reg.name}`);
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    const updated = getRegistrations().filter((r) => r.id !== id);
    saveRegistrations(updated);
    setRegs(updated);
    toast.info("تم حذف الطلب");
  };

  // ── Export ─────────────────────────────────────────────────────────────────
  const handleExport = () => {
    const rows = [
      [
        "الكود",
        "الاسم",
        "النوع",
        "الهاتف",
        "الصف",
        "المجموعة",
        "الحالة",
        "تاريخ التسجيل",
      ],
      ...regs.map((r) => [
        r.code,
        r.name,
        r.type,
        r.phone,
        r.grade,
        r.preferredGroup,
        r.status,
        new Date(r.submittedAt).toLocaleDateString("ar-EG"),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `طلبات_التسجيل_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("تم تصدير البيانات");
  };

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = regs.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      r.name?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.code?.toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || r.status === filterStatus;
    const matchType = filterType === "all" || r.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  const pending = regs.filter((r) => r.status === "pending").length;
  const approved = regs.filter((r) => r.status === "approved").length;
  const rejected = regs.filter((r) => r.status === "rejected").length;

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthRevenue = payments
    .filter((p) => p.date?.startsWith(thisMonth))
    .reduce((a, p) => a + Number(p.amount || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-gray-800 text-base leading-tight">
              لوحة إدارة المنصة
            </h1>
            <p className="text-[11px] text-gray-400">مرحباً بك، المدير</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {pending > 0 && (
            <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-xl text-xs font-bold">
              <Bell size={14} />
              {pending} طلب جديد
            </div>
          )}
          <button
            onClick={() => setShowChangePass(true)}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
            title="تغيير كلمة المرور"
          >
            <Settings size={20} />
          </button>
          <a
            href="/dashboard"
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
            title="لوحة القيادة الرئيسية"
          >
            <LayoutDashboard size={20} />
          </a>
          <button
            onClick={() => {
              clearSession();
              onLogout();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl font-bold text-sm transition-all"
          >
            <LogOut size={16} />
            تسجيل خروج
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 w-fit overflow-x-auto">
          {[
            { key: "overview", label: "🏠 نظرة عامة" },
            { key: "teachers", label: `👨‍🏫 المدرسون` },
            { key: "registrations", label: `📋 الطلبات (${regs.length})` },
            { key: "access", label: "🔗 الأقسام" },
            { key: "settings", label: "⚙️ الإعدادات" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${activeTab === t.key ? "bg-blue-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ─────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Global stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="إجمالي الطلاب"
                value={students.length}
                icon={Users}
                color="bg-blue-600"
                bg="bg-white border border-gray-100"
              />
              <StatCard
                label="طلبات قيد المراجعة"
                value={pending}
                icon={Clock}
                color="bg-yellow-500"
                bg="bg-yellow-50 border border-yellow-100"
              />
              <StatCard
                label="إيرادات هذا الشهر"
                value={`${monthRevenue.toLocaleString()} ج.م`}
                icon={Wallet}
                color="bg-green-600"
                bg="bg-green-50 border border-green-100"
              />
              <StatCard
                label="طلبات مقبولة"
                value={approved}
                icon={CheckCircle2}
                color="bg-purple-600"
                bg="bg-purple-50 border border-purple-100"
              />
            </div>

            {/* Quick Access */}
            <QuickAccessGrid />

            {/* Register link */}
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold mb-1">
                  رابط صفحة التسجيل الإلكتروني
                </h3>
                <p className="text-blue-100 text-sm">
                  شارك هذا الرابط مع الطلاب وأولياء الأمور
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 font-mono text-sm border border-white/30">
                  {typeof window !== "undefined" ? window.location.origin : ""}
                  /register
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${window.location.origin}/register`,
                    );
                    toast.success("تم نسخ الرابط");
                  }}
                  className="px-4 py-2.5 bg-white text-blue-700 rounded-xl font-bold text-sm hover:bg-blue-50 transition-all shadow-md"
                >
                  نسخ الرابط
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Teachers Tab ─────────────────────────────────────────────── */}
        {activeTab === "teachers" && <TeachersTab />}

        {/* ── Registrations Tab ─────────────────────────────────────────── */}
        {activeTab === "registrations" && (
          <div className="space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="إجمالي الطلبات"
                value={regs.length}
                icon={Users}
                color="bg-blue-600"
                bg="bg-white border border-gray-100"
              />
              <StatCard
                label="قيد المراجعة"
                value={pending}
                icon={Clock}
                color="bg-yellow-500"
                bg="bg-yellow-50 border border-yellow-100"
              />
              <StatCard
                label="مقبولة"
                value={approved}
                icon={CheckCircle2}
                color="bg-green-600"
                bg="bg-green-50 border border-green-100"
              />
              <StatCard
                label="مرفوضة"
                value={rejected}
                icon={XCircle}
                color="bg-red-500"
                bg="bg-red-50 border border-red-100"
              />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="بحث بالاسم أو الكود أو الهاتف..."
                    className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 transition-all"
                  />
                </div>

                {/* Status Filter */}
                <div className="flex gap-2 flex-wrap">
                  {[
                    { key: "all", label: "الكل" },
                    { key: "pending", label: `⏳ قيد المراجعة (${pending})` },
                    { key: "approved", label: "✅ مقبول" },
                    { key: "rejected", label: "❌ مرفوض" },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setFilterStatus(key)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${filterStatus === key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Type Filter */}
                <div className="flex gap-2">
                  {[
                    { key: "all", label: "الكل" },
                    { key: "student", label: "طلاب" },
                    { key: "teacher", label: "مدرسون" },
                    { key: "parent", label: "أولياء" },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setFilterType(key)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${filterType === key ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Export + Refresh */}
                <div className="flex gap-2">
                  <button
                    onClick={loadRegs}
                    className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
                    title="تحديث"
                  >
                    <RefreshCw size={18} className="text-gray-600" />
                  </button>
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-sm text-gray-600 transition-all"
                  >
                    <Download size={18} />
                    تصدير
                  </button>
                </div>
              </div>
            </div>

            {/* List */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
                <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users size={28} className="text-gray-300" />
                </div>
                <p className="text-gray-500 font-medium">لا توجد طلبات تسجيل</p>
                <p className="text-sm text-gray-400 mt-1">
                  {regs.length === 0
                    ? "لم يتم التسجيل من صفحة التسجيل الإلكتروني بعد"
                    : "لا توجد نتائج لهذا الفلتر"}
                </p>
                {regs.length === 0 && (
                  <a
                    href="/register"
                    target="_blank"
                    className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
                  >
                    عرض صفحة التسجيل
                  </a>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {filtered.map((reg) => (
                    <RegCard
                      key={reg.id}
                      reg={reg}
                      onApprove={handleApprove}
                      onReject={handleReject}
                      onDelete={handleDelete}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* ── Access Tab ───────────────────────────────────────────────── */}
        {activeTab === "access" && <QuickAccessGrid />}

        {/* ── Settings Tab ─────────────────────────────────────────────── */}
        {activeTab === "settings" && <PortalSettingsTab />}
      </main>

      {/* Change Password Modal */}
      <AnimatePresence>
        {showChangePass && (
          <ChangePasswordModal onClose={() => setShowChangePass(false)} />
        )}
      </AnimatePresence>

      <Toaster position="top-center" richColors />
    </div>
  );
}
