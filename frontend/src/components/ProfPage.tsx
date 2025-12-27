import { useEffect, useState } from "react";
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
} from "@mui/material";
import { getClassesByProf, getBinomesByProf, getChatByBinome, getAllUsers } from "../config/axios.config";
import type { Classe, Binome, Users } from "../models/user.model";

const ProfPage = () => {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [binomes, setBinomes] = useState<Binome[]>([]);
  const [students, setStudents] = useState<{ [key: string]: Users }>({});

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [classesRes, binomesRes, usersRes] = await Promise.all([
        getClassesByProf(user.id),
        getBinomesByProf(user.id),
        getAllUsers(),
      ]);
      setClasses(classesRes.data);
      setBinomes(binomesRes.data);
      
      // Create a map of student IDs to user objects
      const studentsMap: { [key: string]: Users } = {};
      usersRes.data.forEach((u: Users) => {
        if (u.role === "STUDENT") {
          studentsMap[u.id] = u;
        }
      });
      setStudents(studentsMap);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const handleOpenChat = async (binome: Binome) => {
    try {
      const chatRes = await getChatByBinome(binome.id);
      const chatId = chatRes.data.id;
      // Store chat ID in localStorage so ChatComponent can use it
      localStorage.setItem("selectedChatId", chatId);
      // Trigger a custom event to notify ChatComponent
      window.dispatchEvent(new CustomEvent("chatSelected", { detail: { chatId } }));
    } catch (err) {
      console.error("Error opening chat:", err);
      alert("Error opening chat. The chat may not exist yet.");
    }
  };

  if (!user) {
    return <div>Please log in</div>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Page Professeur
      </Typography>
      <Typography variant="h6" gutterBottom>
        Bienvenue {user.prenom} {user.nom}
      </Typography>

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
                <TableCell>Nombre d'Étudiants</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2}>Aucune classe assignée</TableCell>
                </TableRow>
              ) : (
                classes.map((classe) => (
                  <TableRow key={classe.id}>
                    <TableCell>{classe.nom}</TableCell>
                    <TableCell>{classe.studentIds?.length || 0}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Binomes */}
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Binômes
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Étudiant 1</TableCell>
                <TableCell>Étudiant 2</TableCell>
                <TableCell>Classe</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {binomes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>Aucun binôme</TableCell>
                </TableRow>
              ) : (
                binomes.map((binome) => {
                  const student1 = students[binome.student1Id];
                  const student2 = students[binome.student2Id];
                  const classe = classes.find(c => c.id === binome.classeId);
                  
                  return (
                    <TableRow key={binome.id}>
                      <TableCell>
                        {student1 ? `${student1.prenom} ${student1.nom}` : binome.student1Id}
                      </TableCell>
                      <TableCell>
                        {student2 ? `${student2.prenom} ${student2.nom}` : binome.student2Id}
                      </TableCell>
                      <TableCell>{classe?.nom || binome.classeId}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => handleOpenChat(binome)}
                        >
                          Ouvrir Chat
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default ProfPage;
