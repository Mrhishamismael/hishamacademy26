import { useState } from "react";
import { Trash2, Plus, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const SETTINGS_KEY = "academy_portal_settings_v1";

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
  } catch {
    return {};
  }
}

export function PortalSettingsTab() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [newLink, setNewLink] = useState({ label: "", url: "", public: true });
  const [newPrice, setNewPrice] = useState({
    label: "",
    price: "",
    discount: "",
    note: "",
  });

  const save = (updates) => {
    const merged = { ...settings, ...updates };
    setSettings(merged);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch {}
    toast.success("تم الحفظ ✅");
  };

  const reg = settings.registrationOpen !== false;
  const portals = settings.portals || {
    teacher: true,
    student: true,
    parent: true,
  };
  const prices = settings.prices || [];
  const links = settings.links || [];

  const togglePortal = (key) =>
    save({ portals: { ...portals, [key]: !portals[key] } });
  const toggleReg = () => save({ registrationOpen: !reg });

  const addPrice = () => {
    if (!newPrice.label || !newPrice.price) return;
    const updated = [
      ...prices,
      {
        id: Date.now(),
        label: newPrice.label,
        price: Number(newPrice.price),
        discount: Number(newPrice.discount) || 0,
        note: newPrice.note,
      },
    ];
    save({ prices: updated });
    setNewPrice({ label: "", price: "", discount: "", note: "" });
  };
  const deletePrice = (id) =>
    save({ prices: prices.filter((p) => p.id !== id) });

  const addLink = () => {
    if (!newLink.label || !newLink.url) return;
    const updated = [
      ...links,
      {
        id: Date.now(),
        label: newLink.label,
        url: newLink.url,
        public: newLink.public,
      },
    ];
    save({ links: updated });
    setNewLink({ label: "", url: "", public: true });
  };
  const deleteLink = (id) => save({ links: links.filter((l) => l.id !== id) });

  const inp =
    "w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-blue-400 focus:outline-none transition-all";

  return (
    <div className="space-y-6" dir="rtl">
      {/* Portal Locks */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-black text-gray-800 text-lg mb-5">
          🔐 التحكم في البوابات والتسجيل
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`flex items-center justify-between p-4 rounded-2xl border-2 ${reg ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
          >
            <div>
              <p className="font-black text-gray-800">📝 التسجيل الجديد</p>
              <p
                className={`text-xs ${reg ? "text-green-600" : "text-red-500"}`}
              >
                {reg ? "مفتوح للعموم" : "مغلق — لا يمكن التسجيل"}
              </p>
            </div>
            <button
              onClick={toggleReg}
              className={`px-4 py-2 rounded-xl font-black text-sm transition-all ${reg ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
            >
              {reg ? "🟢 مفتوح" : "🔴 مغلق"}
            </button>
          </div>
          {[
            { key: "teacher", label: "بوابة المعلم", icon: "📚" },
            { key: "student", label: "بوابة الطالب", icon: "🎓" },
            { key: "parent", label: "بوابة ولي الأمر", icon: "👨‍👩‍👧" },
          ].map(({ key, label, icon }) => {
            const open = portals[key] !== false;
            return (
              <div
                key={key}
                className={`flex items-center justify-between p-4 rounded-2xl border-2 ${open ? "bg-blue-50 border-blue-200" : "bg-gray-100 border-gray-200"}`}
              >
                <div>
                  <p className="font-black text-gray-800">
                    {icon} {label}
                  </p>
                  <p
                    className={`text-xs ${open ? "text-blue-600" : "text-gray-500"}`}
                  >
                    {open ? "مفتوحة للمستخدمين" : "مغلقة مؤقتاً"}
                  </p>
                </div>
                <button
                  onClick={() => togglePortal(key)}
                  className={`px-4 py-2 rounded-xl font-black text-sm transition-all ${open ? "bg-blue-500 text-white" : "bg-gray-400 text-white"}`}
                >
                  {open ? "🟢 مفتوح" : "🔴 مغلق"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 bg-yellow-50 border border-yellow-100 rounded-xl p-4">
          <p className="text-xs text-yellow-700 font-bold">
            💡 المدير يستطيع الدخول لأي بوابة بغض النظر عن حالة القفل — القفل
            مؤثر على الطلاب والمعلمين فقط
          </p>
        </div>
      </div>

      {/* Price Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-black text-gray-800 text-lg mb-5">
          💰 جدول الأسعار والباقات
        </h3>
        <div className="space-y-3 mb-5">
          {prices.map((pkg) => (
            <div
              key={pkg.id}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200"
            >
              <div className="flex-1">
                <p className="font-black text-gray-800">{pkg.label}</p>
                <p className="text-sm text-blue-600">
                  {pkg.price} ج.م{" "}
                  {pkg.discount > 0 && (
                    <span className="text-red-500 text-xs mr-2">
                      · وفر {pkg.discount} ج
                    </span>
                  )}
                </p>
                {pkg.note && (
                  <p className="text-xs text-gray-400">{pkg.note}</p>
                )}
              </div>
              <button
                onClick={() => deletePrice(pkg.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {prices.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">
              لا توجد باقات — أضف الأولى أدناه
            </p>
          )}
        </div>
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-3">
          <p className="font-bold text-gray-700 text-sm">+ إضافة باقة جديدة</p>
          <div className="grid grid-cols-2 gap-3">
            <input
              className={inp}
              placeholder="اسم الباقة"
              value={newPrice.label}
              onChange={(e) =>
                setNewPrice((p) => ({ ...p, label: e.target.value }))
              }
            />
            <input
              className={inp}
              placeholder="السعر (ج.م)"
              type="number"
              value={newPrice.price}
              onChange={(e) =>
                setNewPrice((p) => ({ ...p, price: e.target.value }))
              }
            />
            <input
              className={inp}
              placeholder="الخصم (اختياري)"
              type="number"
              value={newPrice.discount}
              onChange={(e) =>
                setNewPrice((p) => ({ ...p, discount: e.target.value }))
              }
            />
            <input
              className={inp}
              placeholder="ملاحظة (اختياري)"
              value={newPrice.note}
              onChange={(e) =>
                setNewPrice((p) => ({ ...p, note: e.target.value }))
              }
            />
          </div>
          <button
            onClick={addPrice}
            className="w-full py-3 bg-[#0a2463] text-white rounded-xl font-black text-sm hover:bg-[#0d2d7a] transition-all flex items-center justify-center gap-2"
          >
            <Plus size={16} /> إضافة الباقة
          </button>
        </div>
      </div>

      {/* Links */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-black text-gray-800 text-lg mb-5">
          🔗 الروابط المهمة
        </h3>
        <div className="space-y-3 mb-5">
          {links.map((link) => (
            <div
              key={link.id}
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200"
            >
              <div className="flex-1 min-w-0">
                <p className="font-black text-gray-800 truncate">
                  {link.label}
                </p>
                <p className="text-xs text-blue-600 truncate font-mono">
                  {link.url}
                </p>
                <span
                  className={`text-[10px] font-bold ${link.public ? "text-green-600" : "text-gray-400"}`}
                >
                  {link.public ? "🌐 ظاهر للعموم" : "🔒 داخلي فقط"}
                </span>
              </div>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-blue-400 hover:bg-blue-50 rounded-lg transition-all"
              >
                <ExternalLink size={15} />
              </a>
              <button
                onClick={() => deleteLink(link.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {links.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">
              لا توجد روابط بعد
            </p>
          )}
        </div>
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-3">
          <p className="font-bold text-gray-700 text-sm">+ إضافة رابط</p>
          <input
            className={inp}
            placeholder="اسم الرابط"
            value={newLink.label}
            onChange={(e) =>
              setNewLink((p) => ({ ...p, label: e.target.value }))
            }
          />
          <input
            className={inp}
            placeholder="الرابط https://..."
            value={newLink.url}
            onChange={(e) => setNewLink((p) => ({ ...p, url: e.target.value }))}
          />
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={newLink.public}
              onChange={(e) =>
                setNewLink((p) => ({ ...p, public: e.target.checked }))
              }
              className="w-4 h-4 accent-blue-600"
            />
            <span className="text-sm text-gray-600">
              ظاهر للعموم في صفحة الرئيسية
            </span>
          </label>
          <button
            onClick={addLink}
            className="w-full py-3 bg-[#0a2463] text-white rounded-xl font-black text-sm hover:bg-[#0d2d7a] transition-all flex items-center justify-center gap-2"
          >
            <Plus size={16} /> إضافة الرابط
          </button>
        </div>
      </div>

      {/* Academy Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-black text-gray-800 text-lg mb-5">
          🏫 معلومات الأكاديمية
        </h3>
        <div className="space-y-4">
          {[
            {
              key: "academyName",
              label: "اسم الأكاديمية",
              placeholder: "الأكاديمية التعليمية",
            },
            {
              key: "adminPhone",
              label: "رقم الواتساب/تيليجرام (بدون +)",
              placeholder: "201550012054",
            },
            {
              key: "whatsappGroup",
              label: "رابط مجموعة الواتساب",
              placeholder: "https://chat.whatsapp.com/...",
            },
            {
              key: "telegramChannel",
              label: "رابط قناة تيليجرام",
              placeholder: "https://t.me/...",
            },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-bold text-gray-500 mb-1.5">
                {label}
              </label>
              <input
                className={inp}
                placeholder={placeholder}
                value={settings[key] || ""}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, [key]: e.target.value }))
                }
              />
            </div>
          ))}
          <button
            onClick={() => save(settings)}
            className="w-full py-3 bg-green-600 text-white rounded-xl font-black text-sm hover:bg-green-700 transition-all"
          >
            💾 حفظ معلومات الأكاديمية
          </button>
        </div>
      </div>
    </div>
  );
}
