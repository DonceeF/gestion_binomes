import { useEffect, useState, useCallback, useRef } from "react";
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Alert,
} from "@mui/material";
import {
  getClassesByStudent,
  getStudentsWithoutBinome,
  getAllBinomesByStudent,
  sendInvitation,
  getPendingInvitations,
  getSentInvitations,
  acceptInvitation,
  rejectInvitation,
  getAllUsers,
} from "../config/axios.config";
import type { Classe, Users, Binome, Invitation } from "../models/user.model";

const StudentPage = () => {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [studentsWithoutBinome, setStudentsWithoutBinome] = useState<{
    [classeId: string]: Users[];
  }>({});
  const [myBinomes, setMyBinomes] = useState<{ [classeId: string]: Binome }>(
    {}
  );
  const [pendingInvitations, setPendingInvitations] = useState<Invitation[]>(
    []
  );
  const [sentInvitations, setSentInvitations] = useState<Invitation[]>([]);
  const [selectedClasseId, setSelectedClasseId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );
  const [allUsers, setAllUsers] = useState<{ [key: string]: Users }>({});
  const isLoadingRef = useRef<boolean>(false);

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  const loadData = useCallback(async () => {
    if (!user?.id || isLoadingRef.current) return;
    isLoadingRef.current = true;
    try {
      const [classesRes, binomesRes, usersRes] = await Promise.all([
        getClassesByStudent(user.id),
        getAllBinomesByStudent(user.id).catch(() => ({ data: [] })),
        getAllUsers().catch(() => ({ data: [] })),
      ]);

      // Create users map
      const usersMap: { [key: string]: Users } = {};
      usersRes.data.forEach((u: Users) => {
        usersMap[u.id] = u;
      });
      setAllUsers(usersMap);
      const classesData = classesRes.data as Classe[];
      setClasses(classesData);

      // Load binomes per class
      const binomesMap: { [classeId: string]: Binome } = {};
      const binomesList = binomesRes.data as Binome[];
      binomesList.forEach((binome) => {
        binomesMap[binome.classeId] = binome;
      });
      setMyBinomes(binomesMap);

      // Load students without binome for each class
      const studentsMap: { [classeId: string]: Users[] } = {};
      for (const classe of classesData) {
        // Only load if student doesn't have binome in this class
        if (!binomesMap[classe.id]) {
          try {
            const studentsRes = await getStudentsWithoutBinome(classe.id);
            // Filter out current user
            studentsMap[classe.id] = studentsRes.data.filter(
              (s: Users) => s.id !== user.id
            );
          } catch (err) {
            console.error(
              `Error loading students for class ${classe.id}:`,
              err
            );
            studentsMap[classe.id] = [];
          }
        } else {
          studentsMap[classe.id] = [];
        }
      }
      setStudentsWithoutBinome(studentsMap);

      // Load invitations
      const [pendingRes, sentRes] = await Promise.all([
        getPendingInvitations().catch(() => ({ data: [] })),
        getSentInvitations().catch(() => ({ data: [] })),
      ]);
      setPendingInvitations(pendingRes.data);
      setSentInvitations(sentRes.data);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      isLoadingRef.current = false;
    }
  }, [user?.id]);

  // Set initial selected class
  useEffect(() => {
    if (classes.length > 0 && !selectedClasseId) {
      setSelectedClasseId(classes[0].id);
    }
  }, [classes, selectedClasseId]);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id, loadData]);

  const handleInvite = async (studentId: string, classeId: string) => {
    if (!classeId) {
      setMessage("Please select a class");
      setMessageType("error");
      return;
    }

    try {
      await sendInvitation({
        receiverId: studentId,
        classeId: classeId,
      });
      setMessage("Invitation sent successfully!");
      setMessageType("success");
      loadData();
    } catch (err: any) {
      console.error("Error sending invitation:", err);
      setMessage(
        err.response?.data?.error ||
          "Error sending invitation. " + (err.response?.data?.message || "")
      );
      setMessageType("error");
    }
  };

  const handleAcceptInvitation = async (invitationId: string) => {
    try {
      await acceptInvitation(invitationId);
      setMessage("Invitation accepted! Binome created.");
      setMessageType("success");
      loadData();
    } catch (err: any) {
      console.error("Error accepting invitation:", err);
      setMessage(err.response?.data?.error || "Error accepting invitation");
      setMessageType("error");
    }
  };

  const handleRejectInvitation = async (invitationId: string) => {
    try {
      await rejectInvitation(invitationId);
      setMessage("Invitation rejected");
      setMessageType("success");
      loadData();
    } catch (err: any) {
      console.error("Error rejecting invitation:", err);
      setMessage(err.response?.data?.error || "Error rejecting invitation");
      setMessageType("error");
    }
  };

  if (!user) {
    return <div>Please log in</div>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Page Étudiant
      </Typography>
      <Typography variant="h6" gutterBottom>
        Bienvenue {user.prenom} {user.nom}
      </Typography>

      {message && (
        <Alert
          severity={messageType}
          onClose={() => setMessage("")}
          sx={{ mb: 2 }}
        >
          {message}
        </Alert>
      )}

      {/* My Classes */}
      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Mes Classes
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom de la Classe</TableCell>
                <TableCell>Professeur</TableCell>
                <TableCell>Binôme</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>Aucune classe assignée</TableCell>
                </TableRow>
              ) : (
                classes.map((classe) => {
                  const hasBinome = !!myBinomes[classe.id];
                  const prof = allUsers[classe.profId];
                  const profName = prof ? `${prof.prenom} ${prof.nom}` : "N/A";
                  return (
                    <TableRow key={classe.id}>
                      <TableCell>{classe.nom}</TableCell>
                      <TableCell>{profName}</TableCell>
                      <TableCell>
                        {hasBinome ? (
                          <span style={{ color: "green" }}>✓ A un binôme</span>
                        ) : (
                          <span style={{ color: "orange" }}>Pas de binôme</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Students Without Binome for Selected Class */}
      {selectedClasseId && !myBinomes[selectedClasseId] && (
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Étudiants sans Binôme -{" "}
            {classes.find((c) => c.id === selectedClasseId)?.nom}
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nom</TableCell>
                  <TableCell>Prénom</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!studentsWithoutBinome[selectedClasseId] ||
                studentsWithoutBinome[selectedClasseId].length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      Aucun étudiant sans binôme dans cette classe
                    </TableCell>
                  </TableRow>
                ) : (
                  studentsWithoutBinome[selectedClasseId].map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>{student.nom}</TableCell>
                      <TableCell>{student.prenom}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() =>
                            handleInvite(student.id, selectedClasseId)
                          }
                        >
                          Inviter
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Pending Invitations (Received) */}
      {pendingInvitations.length > 0 && (
        <Card sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Invitations Reçues
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>De</TableCell>
                  <TableCell>Classe</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingInvitations.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell>
                      {invitation.senderName || invitation.senderId}
                    </TableCell>
                    <TableCell>
                      {invitation.classeName || invitation.classeId}
                    </TableCell>
                    <TableCell>
                      {new Date(invitation.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        onClick={() => handleAcceptInvitation(invitation.id)}
                        sx={{ mr: 1 }}
                      >
                        Accepter
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => handleRejectInvitation(invitation.id)}
                      >
                        Refuser
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Sent Invitations */}
      {sentInvitations.length > 0 && (
        <Card sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Invitations Envoyées
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>À</TableCell>
                  <TableCell>Classe</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sentInvitations.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell>
                      {invitation.receiverName || invitation.receiverId}
                    </TableCell>
                    <TableCell>
                      {invitation.classeName || invitation.classeId}
                    </TableCell>
                    <TableCell>
                      {new Date(invitation.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <span
                        style={{
                          color:
                            invitation.status === "PENDING"
                              ? "orange"
                              : invitation.status === "ACCEPTED"
                              ? "green"
                              : "red",
                        }}
                      >
                        {invitation.status === "PENDING"
                          ? "En attente"
                          : invitation.status === "ACCEPTED"
                          ? "Acceptée"
                          : "Refusée"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* My Binomes */}
      {Object.keys(myBinomes).length > 0 && (
        <Card sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Mes Binômes
          </Typography>
          {Object.values(myBinomes).map((binome) => {
            const classe = classes.find((c) => c.id === binome.classeId);
            // Find the partner student
            const partnerId =
              binome.student1Id === user.id
                ? binome.student2Id
                : binome.student1Id;
            const partner = allUsers[partnerId];
            const partnerName = partner
              ? `${partner.prenom} ${partner.nom}`
              : partnerId;

            return (
              <Box
                key={binome.id}
                sx={{ mb: 2, p: 2, border: "1px solid #ddd", borderRadius: 1 }}
              >
                <Typography variant="subtitle1">
                  Classe: {classe?.nom || binome.classeId}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Binôme avec: {partnerName}
                </Typography>
              </Box>
            );
          })}
        </Card>
      )}
    </Box>
  );
};

export default StudentPage;
