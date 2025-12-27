import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:8081",
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getAllUsers = () => {
  return instance.get("/api/user");
};

export const createUser = (data: any) => {
  return instance.post("/api/user", data);
};

export const updateUser = (id: string, data: any) => {
  return instance.put(`/api/user/${id}`, data);
};

export const deleteUser = (id: string) => {
  return instance.delete(`/api/user/${id}`);
};

// Classe APIs
export const getAllClasses = () => {
  return instance.get("/api/classe");
};

export const createClasse = (data: any) => {
  return instance.post("/api/classe", data);
};

export const updateClasse = (id: string, data: any) => {
  return instance.put(`/api/classe/${id}`, data);
};

export const deleteClasse = (id: string) => {
  return instance.delete(`/api/classe/${id}`);
};

export const getClassesByProf = (profId: string) => {
  return instance.get(`/api/classe/prof/${profId}`);
};

export const getClassesByStudent = (studentId: string) => {
  return instance.get(`/api/classe/student/${studentId}`);
};

// Binome APIs
export const getAllBinomes = () => {
  return instance.get("/api/binome");
};

export const createBinome = (data: any) => {
  return instance.post("/api/binome", data);
};

export const getBinomesByClasse = (classeId: string) => {
  return instance.get(`/api/binome/classe/${classeId}`);
};

export const getBinomesByProf = (profId: string) => {
  return instance.get(`/api/binome/prof/${profId}`);
};

export const getBinomeByStudent = (studentId: string) => {
  return instance.get(`/api/binome/student/${studentId}`);
};

export const getAllBinomesByStudent = (studentId: string) => {
  return instance.get(`/api/binome/student/${studentId}/all`);
};

// Invitation APIs
export const sendInvitation = (data: { receiverId: string; classeId: string }) => {
  return instance.post("/api/invitation", data);
};

export const acceptInvitation = (invitationId: string) => {
  return instance.post(`/api/invitation/${invitationId}/accept`);
};

export const rejectInvitation = (invitationId: string) => {
  return instance.post(`/api/invitation/${invitationId}/reject`);
};

export const getPendingInvitations = () => {
  return instance.get("/api/invitation/pending");
};

export const getSentInvitations = () => {
  return instance.get("/api/invitation/sent");
};

// Student APIs
export const getStudentsWithoutBinome = (classeId?: string) => {
  const url = classeId
    ? `/api/user/students/without-binome?classeId=${classeId}`
    : "/api/user/students/without-binome";
  return instance.get(url);
};

export const getStudentsByClasse = (classeId: string) => {
  return instance.get(`/api/user/students/classe/${classeId}`);
};

// Chat APIs
export const getChatsByProf = (profId: string) => {
  return instance.get(`/api/chat/prof/${profId}`);
};

export const getChatsByStudent = (studentId: string) => {
  return instance.get(`/api/chat/student/${studentId}`);
};

export const getChatByBinome = (binomeId: string) => {
  return instance.get(`/api/chat/binome/${binomeId}`);
};

// Message APIs
export const getMessagesByChat = (chatId: string) => {
  return instance.get(`/api/message/chat/${chatId}`);
};

export const sendMessage = (data: any) => {
  return instance.post("/api/message", data);
};

export default instance;
