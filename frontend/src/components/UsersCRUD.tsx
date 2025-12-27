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
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../config/axios.config";
import { type Users as UserType } from "../models/user.model";

type UserForm = {
  nom: string;
  prenom: string;
  email: string;
  role: "STUDENT" | "PROF";
  password?: string;
};

const UsersCRUD = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<UserForm>();

  const loadUsers = useCallback(async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error("Error loading users:", err);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const onSubmit: SubmitHandler<UserForm> = async (data) => {
    try {
      const payload: any = {
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        role: data.role,
        active: true,
        hadBinome: false,
      };

      // Only include password if it's provided (for new users or when updating)
      if (data.password && data.password.trim() !== "") {
        payload.password = data.password;
      }

      if (editingId) {
        await updateUser(editingId, payload);
      } else {
        if (!data.password || data.password.trim() === "") {
          alert("Password is required for new users");
          return;
        }
        await createUser(payload);
      }
      reset();
      setEditingId(null);
      loadUsers();
    } catch (err: any) {
      console.error("Error saving user:", err);
      alert(err.response?.data?.error || "Error saving user");
    }
  };

  const handleEdit = (user: UserType) => {
    setValue("nom", user.nom);
    setValue("prenom", user.prenom);
    setValue("email", user.email);
    setValue("role", user.role as "STUDENT" | "PROF");
    setEditingId(user.id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(id);
      loadUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Error deleting user");
    }
  };

  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  if (user?.role !== "ADMIN") {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>Access Denied</h2>
        <p>Only administrators can manage users.</p>
      </div>
    );
  }

  return (
    <>
      <CssBaseline />
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Gestion des Utilisateurs
        </Typography>

        <Card sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            {editingId ? "Modifier l'Utilisateur" : "Créer un Utilisateur"}
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <FormControl fullWidth>
              <FormLabel>Nom</FormLabel>
              <TextField
                placeholder="Nom"
                {...register("nom", { required: "Nom is required" })}
                error={!!errors.nom}
                helperText={errors.nom?.message}
              />
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>Prénom</FormLabel>
              <TextField
                placeholder="Prénom"
                {...register("prenom", { required: "Prénom is required" })}
                error={!!errors.prenom}
                helperText={errors.prenom?.message}
              />
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>Email</FormLabel>
              <TextField
                placeholder="Email"
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email",
                  },
                })}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>Rôle</FormLabel>
              <Select
                {...register("role", { required: "Role is required" })}
                error={!!errors.role}
                defaultValue=""
              >
                <MenuItem value="">Sélectionner un rôle</MenuItem>
                <MenuItem value="STUDENT">Étudiant</MenuItem>
                <MenuItem value="PROF">Professeur</MenuItem>
              </Select>
              {errors.role && (
                <FormHelperText error>{errors.role.message}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth>
              <FormLabel>
                Mot de passe{" "}
                {editingId && "(laisser vide pour ne pas modifier)"}
              </FormLabel>
              <TextField
                type="password"
                placeholder="Password"
                {...register("password", {
                  required: !editingId ? "Password is required" : false,
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                error={!!errors.password}
                helperText={errors.password?.message}
              />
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
                <TableCell>Prénom</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rôle</TableCell>
                {/* <TableCell>Status</TableCell> */}
                <TableCell>Binôme</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>{u.nom}</TableCell>
                  <TableCell>{u.prenom}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.role}
                      color={
                        u.role === "ADMIN"
                          ? "error"
                          : u.role === "PROF"
                          ? "primary"
                          : "default"
                      }
                      size="small"
                    />
                  </TableCell>
                  {/* <TableCell>
                    <Chip
                      label={u.active ? "Actif" : "Inactif"}
                      color={u.active ? "success" : "default"}
                      size="small"
                    />
                  </TableCell> */}
                  <TableCell>
                    <Chip
                      label={u.hadBinome ? "Oui" : "Non"}
                      color={u.hadBinome ? "info" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      onClick={() => handleEdit(u)}
                      sx={{ mr: 1 }}
                    >
                      Modifier
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleDelete(u.id)}
                    >
                      Supprimer
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
};

export default UsersCRUD;
