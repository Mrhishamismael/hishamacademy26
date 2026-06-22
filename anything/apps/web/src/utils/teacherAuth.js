const TEACHER_SESSION_KEY = "teacher_session_v1";
const TEACHERS_LIST_KEY = "teachers_list_v1";
const DEFAULT_TEACHER = {
  email: "teacher@school.com",
  password: "Teacher@2024",
  name: "المعلم",
};

// Check admin-created teachers list first, then fall back to default
export function findTeacher(email, password) {
  if (typeof window === "undefined") return null;
  try {
    const list = JSON.parse(localStorage.getItem(TEACHERS_LIST_KEY) || "[]");
    const found = list.find(
      (t) =>
        t.email?.toLowerCase() === email.toLowerCase() &&
        t.password === password,
    );
    if (found) return found;
  } catch {}
  // Fall back to default credentials
  if (
    email.toLowerCase() === DEFAULT_TEACHER.email.toLowerCase() &&
    password === DEFAULT_TEACHER.password
  ) {
    return DEFAULT_TEACHER;
  }
  return null;
}

export function getTeacherSession() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(sessionStorage.getItem(TEACHER_SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function setTeacherSession(data) {
  sessionStorage.setItem(TEACHER_SESSION_KEY, JSON.stringify(data));
}

export function clearTeacherSession() {
  sessionStorage.removeItem(TEACHER_SESSION_KEY);
}
