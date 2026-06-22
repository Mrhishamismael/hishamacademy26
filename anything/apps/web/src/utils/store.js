import { create } from "zustand";
import { db } from "@/utils/db";

const generateCode = (students) => {
  const maxNum = students.reduce((max, s) => {
    const num = parseInt(s.code?.replace("ST-", "") || "0");
    return Math.max(max, isNaN(num) ? 0 : num);
  }, 0);
  return `ST-${String(maxNum + 1).padStart(4, "0")}`;
};

export const useStore = create((set, get) => ({
  students: [],
  attendance: [],
  payments: [],
  exams: [],
  groups: [],
  homework: [],
  notifications: [],
  loading: true,

  fetchData: async () => {
    set({ loading: true });
    const students = await db.getAll("students");
    const attendance = await db.getAll("attendance");
    const payments = await db.getAll("payments");
    const exams = await db.getAll("exams");
    const groups = await db.getAll("groups");
    const homework = await db.getAll("homework");
    const notifications = await db.getAll("notifications");
    set({
      students,
      attendance,
      payments,
      exams,
      groups,
      homework,
      notifications,
      loading: false,
    });
  },

  addStudent: async (student) => {
    const currentStudents = get().students;
    const code = generateCode(currentStudents);
    const newStudent = {
      ...student,
      code,
      createdAt: new Date().toISOString(),
    };
    const id = await db.add("students", newStudent);
    set((state) => ({ students: [...state.students, { ...newStudent, id }] }));
  },

  updateStudent: async (student) => {
    await db.update("students", student);
    set((state) => ({
      students: state.students.map((s) => (s.id === student.id ? student : s)),
    }));
  },

  deleteStudent: async (id) => {
    await db.delete("students", id);
    set((state) => ({
      students: state.students.filter((s) => s.id !== id),
    }));
  },

  markAttendance: async (record) => {
    const existingRecords = get().attendance;
    const dateStr = record.date; // YYYY-MM-DD
    const existing = existingRecords.find(
      (a) => a.studentId === record.studentId && a.date.startsWith(dateStr),
    );
    if (existing) {
      const updated = { ...existing, status: record.status };
      await db.update("attendance", updated);
      set((state) => ({
        attendance: state.attendance.map((a) =>
          a.id === existing.id ? updated : a,
        ),
      }));
    } else {
      const dateISO = new Date(dateStr + "T12:00:00").toISOString();
      const id = await db.add("attendance", { ...record, date: dateISO });
      set((state) => ({
        attendance: [...state.attendance, { ...record, date: dateISO, id }],
      }));
    }
  },

  addPayment: async (payment) => {
    const id = await db.add("payments", {
      ...payment,
      date: new Date().toISOString(),
    });
    set((state) => ({ payments: [...state.payments, { ...payment, id }] }));
  },

  deletePayment: async (id) => {
    await db.delete("payments", id);
    set((state) => ({
      payments: state.payments.filter((p) => p.id !== id),
    }));
  },

  addExam: async (exam) => {
    const id = await db.add("exams", {
      ...exam,
      createdAt: new Date().toISOString(),
    });
    set((state) => ({ exams: [...state.exams, { ...exam, id }] }));
  },

  updateExam: async (exam) => {
    await db.update("exams", exam);
    set((state) => ({
      exams: state.exams.map((e) => (e.id === exam.id ? exam : e)),
    }));
  },

  deleteExam: async (id) => {
    await db.delete("exams", id);
    set((state) => ({ exams: state.exams.filter((e) => e.id !== id) }));
  },

  // Homework actions
  addHomework: async (homework) => {
    const id = await db.add("homework", {
      ...homework,
      createdAt: new Date().toISOString(),
    });
    set((state) => ({ homework: [...state.homework, { ...homework, id }] }));
  },

  updateHomework: async (homework) => {
    await db.update("homework", homework);
    set((state) => ({
      homework: state.homework.map((h) =>
        h.id === homework.id ? homework : h,
      ),
    }));
  },

  deleteHomework: async (id) => {
    await db.delete("homework", id);
    set((state) => ({ homework: state.homework.filter((h) => h.id !== id) }));
  },

  // Notifications actions
  addNotification: async (notification) => {
    const id = await db.add("notifications", {
      ...notification,
      createdAt: new Date().toISOString(),
      read: false,
    });
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id, read: false },
      ],
    }));
  },

  markNotificationRead: async (id) => {
    const notification = get().notifications.find((n) => n.id === id);
    if (notification) {
      const updated = { ...notification, read: true };
      await db.update("notifications", updated);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? updated : n,
        ),
      }));
    }
  },

  deleteNotification: async (id) => {
    await db.delete("notifications", id);
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAllNotifications: async () => {
    const allNotifications = get().notifications;
    for (const notification of allNotifications) {
      await db.delete("notifications", notification.id);
    }
    set({ notifications: [] });
  },
}));
