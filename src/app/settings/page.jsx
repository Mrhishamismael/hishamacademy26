import React from "react";
import {
  Download,
  Upload,
  Database,
  AlertCircle,
  HardDrive,
  FileJson,
  Trash2,
  Shield,
  Languages,
  Palette,
  Cloud,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/utils/store";
import { toast } from "sonner";
import { db } from "@/utils/db";

export default function Settings() {
  const { students, attendance, payments, exams, homework, fetchData } =
    useStore();
  const [exporting, setExporting] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Export all data
  const handleExport = async () => {
    setExporting(true);
    try {
      const schedules = (() => {
        try {
          return JSON.parse(localStorage.getItem("schedules") || "[]");
        } catch {
          return [];
        }
      })();

      const data = {
        version: "2.0",
        exportDate: new Date().toISOString(),
        students,
        attendance,
        payments,
        exams,
        homework: homework || [],
        schedules,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `نسخة_احتياطية_${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("تم تصدير النسخة الاحتياطية بنجاح ✅");
    } catch (err) {
      console.error(err);
      toast.error("فشل التصدير");
    } finally {
      setExporting(false);
    }
  };

  // Import data
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!data.students || !Array.isArray(data.students))
          throw new Error("ملف غير صالح");
        if (
          !window.confirm("سيتم استبدال جميع البيانات الحالية. هل أنت متأكد؟")
        ) {
          setImporting(false);
          e.target.value = "";
          return;
        }

        // Clear IndexedDB stores
        for (const store of [
          "students",
          "attendance",
          "payments",
          "exams",
          "homework",
        ]) {
          const items = await db.getAll(store);
          for (const item of items) await db.delete(store, item.id);
        }

        // Import from file
        for (const s of data.students || []) {
          const { id, ...rest } = s;
          await db.add("students", rest);
        }
        for (const a of data.attendance || []) {
          const { id, ...rest } = a;
          await db.add("attendance", rest);
        }
        for (const p of data.payments || []) {
          const { id, ...rest } = p;
          await db.add("payments", rest);
        }
        for (const ex of data.exams || []) {
          const { id, ...rest } = ex;
          await db.add("exams", rest);
        }
        for (const hw of data.homework || []) {
          const { id, ...rest } = hw;
          await db.add("homework", rest);
        }
        if (data.schedules)
          localStorage.setItem("schedules", JSON.stringify(data.schedules));

        await fetchData();
        toast.success("تم استيراد البيانات بنجاح! 🎉");
      } catch (err) {
        console.error(err);
        toast.error("فشل الاستيراد — تأكد من صحة الملف");
      } finally {
        setImporting(false);
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  // Delete all data
  const handleDeleteAll = async () => {
    setDeleting(true);
    try {
      for (const store of [
        "students",
        "attendance",
        "payments",
        "exams",
        "homework",
        "notifications",
      ]) {
        try {
          const items = await db.getAll(store);
          for (const item of items) await db.delete(store, item.id);
        } catch {}
      }
      localStorage.removeItem("schedules");
      localStorage.removeItem("schedule");
      localStorage.removeItem("dismissed_notifs");
      await fetchData();
      setShowDeleteConfirm(false);
      toast.success("تم حذف جميع البيانات بنجاح");
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ أثناء الحذف");
    } finally {
      setDeleting(false);
    }
  };

  const totalRecords =
    students.length +
    attendance.length +
    payments.length +
    exams.length +
    (homework?.length || 0);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          الإعدادات
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          إدارة النسخ الاحتياطية وبيانات النظام
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          {
            label: "الطلاب",
            value: students.length,
            color: "bg-blue-50 dark:bg-blue-900/20 text-blue-600",
          },
          {
            label: "سجلات الحضور",
            value: attendance.length,
            color: "bg-green-50 dark:bg-green-900/20 text-green-600",
          },
          {
            label: "المدفوعات",
            value: payments.length,
            color: "bg-purple-50 dark:bg-purple-900/20 text-purple-600",
          },
          {
            label: "الامتحانات",
            value: exams.length,
            color: "bg-orange-50 dark:bg-orange-900/20 text-orange-600",
          },
          {
            label: "الواجبات",
            value: homework?.length || 0,
            color: "bg-pink-50 dark:bg-pink-900/20 text-pink-600",
          },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 text-center"
          >
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Backup Section */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center">
            <Database size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">
              النسخ الاحتياطي
            </h3>
            <p className="text-xs text-gray-500">
              احفظ بياناتك واستعدها في أي وقت
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Export */}
          <div className="flex items-start gap-4 p-5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center flex-shrink-0">
              <Download size={22} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-800 dark:text-white mb-1">
                تصدير النسخة الاحتياطية
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                يحتوي على {totalRecords.toLocaleString()} سجل — طلاب، حضور،
                مدفوعات، امتحانات، واجبات، جدول
              </p>
              <p className="text-xs text-blue-500 mb-3">
                ✓ يشمل الجدول والواجبات أيضاً (الإصدار 2.0)
              </p>
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md"
              >
                {exporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    جاري التصدير...
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    تصدير الآن
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="flex items-start gap-4 p-5 bg-green-50 dark:bg-green-900/20 rounded-2xl">
            <div className="w-12 h-12 bg-green-600 text-white rounded-xl flex items-center justify-center flex-shrink-0">
              <Upload size={22} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-800 dark:text-white mb-1">
                استيراد نسخة احتياطية
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                استعد بياناتك من ملف JSON سابق — سيتم استبدال البيانات الحالية
              </p>
              <input
                type="file"
                accept="application/json"
                ref={fileInputRef}
                onChange={handleImport}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md"
              >
                {importing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    جاري الاستيراد...
                  </>
                ) : (
                  <>
                    <Upload size={18} />
                    اختر ملف JSON
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-900/30">
            <AlertCircle
              size={20}
              className="text-orange-500 flex-shrink-0 mt-0.5"
            />
            <div className="text-sm text-orange-700 dark:text-orange-400">
              <p className="font-bold mb-1">تنبيه مهم:</p>
              <p>
                عند الاستيراد، سيتم <strong>حذف جميع البيانات الحالية</strong>{" "}
                واستبدالها بالبيانات من الملف. تأكد من تصدير نسخة احتياطية أولاً.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Info */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <HardDrive size={20} className="text-gray-500" />
          <h4 className="font-bold text-gray-700 dark:text-gray-300">
            معلومات التخزين
          </h4>
        </div>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center justify-between">
            <span>نوع التخزين:</span>
            <span className="font-mono font-bold text-gray-800 dark:text-white">
              IndexedDB (محلي)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>إجمالي السجلات:</span>
            <span className="font-bold text-gray-800 dark:text-white">
              {totalRecords.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>آخر تحديث:</span>
            <span className="font-bold text-gray-800 dark:text-white">
              {new Date().toLocaleDateString("ar-EG")}
            </span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-red-100 dark:border-red-900/30 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-red-100 dark:border-red-900/30 flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-center">
            <Trash2 size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-red-600">منطقة الخطر</h3>
            <p className="text-xs text-gray-500">
              إجراءات لا يمكن التراجع عنها
            </p>
          </div>
        </div>
        <div className="p-6">
          {!showDeleteConfirm ? (
            <div className="flex items-start gap-4 p-5 bg-red-50 dark:bg-red-900/20 rounded-2xl">
              <div className="flex-1">
                <h4 className="font-bold text-red-600 mb-1">
                  حذف كافة البيانات
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  سيتم حذف جميع الطلاب، الحضور، المدفوعات، الامتحانات، الواجبات،
                  والجدول نهائياً.
                </p>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                >
                  <Trash2 size={18} /> حذف كافة البيانات
                </button>
              </div>
            </div>
          ) : (
            <div className="p-5 bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-2xl">
              <p className="font-bold text-red-700 dark:text-red-400 text-lg mb-2">
                ⚠️ هل أنت متأكد تماماً؟
              </p>
              <p className="text-sm text-red-600 dark:text-red-400 mb-4">
                سيتم حذف <strong>{totalRecords} سجل</strong> بشكل نهائي ولا يمكن
                استرداده. صدّر نسخة احتياطية قبل المتابعة!
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAll}
                  disabled={deleting}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                >
                  {deleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري الحذف...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      نعم، احذف كل شيء
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="text-center py-8">
        <p className="text-sm text-gray-400">
          نظام إدارة الطلاب — الإصدار 2.0.0
        </p>
        <p className="text-xs text-gray-400 mt-1">
          بُني بكل ❤️ للمعلمين والمدرسين
        </p>
      </div>
    </div>
  );
}
