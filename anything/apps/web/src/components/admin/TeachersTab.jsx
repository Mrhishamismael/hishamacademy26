import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  Search,
  Phone,
  Mail,
  Users,
  BookOpen,
  Edit2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { getTeachersList, saveTeachersList } from "@/utils/teachers";
import { TeacherFormModal } from "./TeacherFormModal";
import { WAIconAdmin } from "./WAIcon";

export function TeachersTab() {
  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [search, setSearch] = useState([]);

  useEffect(() => {
    setTeachers(getTeachersList());
  }, []);

  const saveTeacher = (t) => {
    let updated;
    if (editingTeacher) {
      updated = teachers.map((x) => (x.id === t.id ? t : x));
      toast.success("تم تحديث بيانات المدرس ✅");
    } else {
      updated = [t, ...teachers];
      toast.success(`تم إضافة ${t.name} بنجاح 🎉`);
    }
    setTeachers(updated);
    saveTeachersList(updated);
    setEditingTeacher(null);
  };

  const deleteTeacher = (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا المدرس؟")) return;
    const updated = teachers.filter((t) => t.id !== id);
    setTeachers(updated);
    saveTeachersList(updated);
    toast.info("تم حذف المدرس");
  };

  const sendWA = (t) => {
    const msg = `السلام عليكم أستاذ ${t.name}،\n\nبيانات دخول بوابة المعلم:\n🌐 الرابط: ${typeof window !== "undefined" ? window.location.origin : ""}/teacher\n📧 البريد: ${t.email}\n🔑 كلمة المرور: ${t.password}\n\nمع تحيات الإدارة`;
    const url = `https://wa.me/2${String(t.phone).replace(/^0/, "")}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  const searchStr = Array.isArray(search) ? "" : search;
  const filtered = teachers.filter(
    (t) =>
      !searchStr ||
      t.name?.toLowerCase().includes(searchStr.toLowerCase()) ||
      t.subject?.toLowerCase().includes(searchStr.toLowerCase()) ||
      t.phone?.includes(searchStr),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">إدارة المدرسين</h2>
          <p className="text-sm text-gray-500">
            أضف وعدّل بيانات دخول المدرسين — المدير هو المسؤول الوحيد عن إضافة
            المدرسين
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTeacher(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-sm transition-all shadow-md"
        >
          <Plus size={18} /> إضافة مدرس جديد
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "إجمالي المدرسين",
            val: teachers.length,
            c: "text-purple-600",
            bg: "bg-purple-50 border-purple-100",
          },
          {
            label: "لديهم بريد إلكتروني",
            val: teachers.filter((t) => t.email).length,
            c: "text-blue-600",
            bg: "bg-blue-50 border-blue-100",
          },
          {
            label: "مجموعات محددة",
            val: teachers.filter((t) => t.groups).length,
            c: "text-green-600",
            bg: "bg-green-50 border-green-100",
          },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} border rounded-2xl p-4`}>
            <p className={`text-2xl font-black ${s.c}`}>{s.val}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          value={searchStr}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="بحث بالاسم أو المادة أو الهاتف..."
          className="w-full pr-10 pl-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-400 transition-all shadow-sm"
        />
      </div>

      {/* Teacher Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookOpen size={28} className="text-purple-400" />
          </div>
          <p className="text-gray-500 font-medium text-lg">
            {teachers.length === 0 ? "لا يوجد مدرسون بعد" : "لا توجد نتائج"}
          </p>
          <p className="text-sm text-gray-400 mt-2 mb-6">
            ابدأ بإضافة أول مدرس للمنصة وسيتمكن من الدخول ببياناته
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all"
          >
            <Plus size={18} /> إضافة أول مدرس
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl flex-shrink-0">
                    {t.name?.[0] || "م"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-gray-800 truncate">
                      {t.name}
                    </h3>
                    {t.subject && (
                      <p className="text-xs text-purple-600 font-medium">
                        {t.subject}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditingTeacher(t);
                        setShowForm(true);
                      }}
                      className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => deleteTeacher(t.id)}
                      className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-gray-400 flex-shrink-0" />
                    <span className="font-mono text-xs">{t.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-gray-400 flex-shrink-0" />
                    <span className="text-xs truncate">{t.email || "—"}</span>
                  </div>
                  {t.groups && (
                    <div className="flex items-center gap-2">
                      <Users
                        size={13}
                        className="text-gray-400 flex-shrink-0"
                      />
                      <span className="text-xs truncate">{t.groups}</span>
                    </div>
                  )}
                </div>

                <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 mb-3">
                  <p className="text-xs text-purple-700 font-bold mb-0.5">
                    🔑 بيانات الدخول
                  </p>
                  <p className="text-xs text-purple-600 font-mono truncate">
                    {t.email}
                  </p>
                  <p className="text-xs text-purple-500">
                    كلمة المرور:{" "}
                    {"•".repeat(Math.min(t.password?.length || 0, 10))}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => sendWA(t)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 text-green-600 rounded-xl text-xs font-bold hover:bg-green-100 transition-all"
                  >
                    <WAIconAdmin size={14} /> إرسال البيانات
                  </button>
                  <a
                    href="/teacher"
                    target="_blank"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-purple-50 text-purple-600 rounded-xl text-xs font-bold hover:bg-purple-100 transition-all"
                  >
                    <BookOpen size={14} /> بوابته
                  </a>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <BookOpen size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-blue-800 text-sm mb-1">
              💡 كيف يسجّل المدرس الدخول؟
            </p>
            <p className="text-xs text-blue-700 leading-relaxed">
              يذهب المدرس إلى{" "}
              <span className="font-mono font-bold bg-blue-100 px-1 rounded">
                /teacher
              </span>{" "}
              ويستخدم البريد وكلمة المرور التي أضفتها له. اضغط "إرسال البيانات"
              لإرسال بيانات الدخول مباشرة عبر واتساب.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <TeacherFormModal
            teacher={editingTeacher}
            onClose={() => {
              setShowForm(false);
              setEditingTeacher(null);
            }}
            onSave={saveTeacher}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
