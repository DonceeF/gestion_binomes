import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import {
  Box,
  Button,
  CssBaseline,
  FormControl,
  FormLabel,
  TextField,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  FormHelperText,
  Chip,
} from "@mui/material";
import {
  getAllClasses,
  createClasse,
  updateClasse,
  deleteClasse,
  getAllUsers,
} from "../config/axios.config";
import { type Classe } from "../models/user.model";
import { type Users } from "../models/user.model";

type ClasseForm = {
  nom: string;
  profId: string;
  studentIds: string[];
};

const ClassesCRUD = () => {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [profs, setProfs] = useState<Users[]>([]);
  const [students, setStudents] = useState<Users[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ClasseForm>();

  const loadData = useCallback(async () => {
    try {
      const [classesRes, usersRes] = await Promise.all([
        getAllClasses(),
        getAllUsers(),
      ]);
      setClasses(classesRes.data);
      setProfs(usersRes.data.filter((u: Users) => u.role === "PROF"));
      setStudents(usersRes.data.filter((u: Users) => u.role === "STUDENT"));
    } catch (err) {
      console.error("Error loading data:", err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onSubmit: SubmitHandler<ClasseForm> = async (data) => {
    try {
      const payload = {
        ...data,
        studentIds: selectedStudents,
      };
      if (editingId) {
        await updateClasse(editingId, payload);
      } else {
        await createClasse(payload);
      }
      reset();
      setSelectedStudents([]);
      setEditingId(null);
      loadData();
    } catch (err) {
      console.error("Error saving classe:", err);
      alert("Error saving classe");
    }
  };

  const handleEdit = (classe: Classe) => {
    setValue("nom", classe.nom);
    setValue("profId", classe.profId);
    setSelectedStudents(classe.studentIds || []);
    setEditingId(classe.id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this classe?")) return;
    try {
      await deleteClasse(id);
      loadData();
    } catch (err) {
      console.error("Error deleting classe:", err);
      alert("Error deleting classe");
    }
  };

  const toggleStudent = (studentId: string) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  if (user?.role !== "ADMIN") {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>Access Denied</h2>
        <p>Only administrators can manage classes.</p>
      </div>
    );
  }

  return (
    <>
      <CssBaseline />
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Gestion des Classes
        </Typography>

        <Card sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            {editingId ? "Modifier la Classe" : "Créer une Classe"}
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <FormControl fullWidth>
              <FormLabel>Nom de la Classe</FormLabel>
              <TextField
                placeholder="Nom"
                {...register("nom", { required: "Nom is required" })}
                error={!!errors.nom}
                helperText={errors.nom?.message}
              />
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>Professeur</FormLabel>
              <Select
                {...register("profId", { required: "Prof is required" })}
                error={!!errors.profId}
                defaultValue=""
              >
                <MenuItem value="">Sélectionner un professeur</MenuItem>
                {profs.map((prof) => (
                  <MenuItem key={prof.id} value={prof.id}>
                    {prof.prenom} {prof.nom}
                  </MenuItem>
                ))}
              </Select>
              {errors.profId && (
                <FormHelperText error>{errors.profId.message}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>Étudiants</FormLabel>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  p: 2,
                  border: "1px solid #ccc",
                  borderRadius: 1,
                }}
              >
                {students.map((student) => (
                  <Chip
                    key={student.id}
                    label={`${student.prenom} ${student.nom}`}
                    onClick={() => toggleStudent(student.id)}
                    color={
                      selectedStudents.includes(student.id)
                        ? "primary"
                        : "default"
                    }
                    variant={
                      selectedStudents.includes(student.id)
                        ? "filled"
                        : "outlined"
                    }
                  />
                ))}
              </Box>
            </FormControl>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button type="submit" variant="contained">
                {editingId ? "Mettre à jour" : "Créer"}
              </Button>
              {editingId && (
                <Button
                  variant="outlined"
                  onClick={() => {
                    reset();
                    setSelectedStudents([]);
                    setEditingId(null);
                  }}
                >
                  Annuler
                </Button>
              )}
            </Box>
          </Box>
        </Card>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom</TableCell>
                <TableCell>Professeur</TableCell>
                <TableCell>Nombre d'étudiants</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes.map((classe) => {
                const prof = profs.find((p) => p.id === classe.profId);
                return (
                  <TableRow key={classe.id}>
                    <TableCell>{classe.nom}</TableCell>
                    <TableCell>
                      {prof ? `${prof.prenom} ${prof.nom}` : "N/A"}
                    </TableCell>
                    <TableCell>{classe.studentIds?.length || 0}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() => handleEdit(classe)}
                        sx={{ mr: 1 }}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleDelete(classe.id)}
                      >
                        Supprimer
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
};

export default ClassesCRUD;
