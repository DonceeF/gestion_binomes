import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from "react";

import {
  Box,
  Button,
  CssBaseline,
  FormControl,
  FormLabel,
  TextField,
  Typography,
  Card,
  Alert,
} from "@mui/material";

type UserInput = {
  email: string;
  password: string;
};

const Login = () => {
  const [error, setError] = useState<string>("");

  const navigate = useNavigate();

  const login = async (email: string, password: string) => {
    try {
      setError("");
      // Trim whitespace from email and password
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();

      console.log("Attempting login with email:", trimmedEmail);
      const res = await axios.post("http://localhost:8081/auth/login", {
        email: trimmedEmail,
        password: trimmedPassword,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      console.log("Login successful! User data:", res.data.user);
      console.log("Token stored:", res.data.token ? "Yes" : "No");
      console.log("User stored:", res.data.user ? "Yes" : "No");
      navigate("/accueil");
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error || err.message || "Login failed";
      setError(errorMessage);
      console.error("Login error:", err.response?.data || err);
      console.error("Request was:", { email: email.trim(), password: "***" });
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserInput>();
  const onSubmit: SubmitHandler<UserInput> = (data) => {
    login(data.email, data.password);
  };

  return (
    <>
      <CssBaseline />

      <Box
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Card
          variant="outlined"
          sx={{
            width: "100%",
            maxWidth: 420,
            p: 4,
            display: "flex",
            flexDirection: "column",
            gap: 3,
            boxShadow:
              "hsla(220, 30%, 5%, 0.05) 0px 5px 15px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px",
          }}
        >
          {/* <Typography variant="h3" textAlign="center">
            DuoEdu
          </Typography> */}
          <img src="/public/binome_img-remove.png" alt="User" />

          {error && (
            <Alert severity="error" onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {/* USERNAME */}
            <FormControl
              fullWidth
              sx={{
                display: "flex",
                flexDirection: "column",

                alignItems: "flex-start",
              }}
            >
              <FormLabel>Email</FormLabel>
              <TextField
                sx={{
                  width: "100%",
                }}
                placeholder="Email"
                variant="outlined"
                {...register("email", { required: "Email is required" })}
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
              />
            </FormControl>

            {/* PASSWORD */}
            <FormControl
              fullWidth
              sx={{
                display: "flex",
                flexDirection: "column",

                alignItems: "flex-start",
              }}
            >
              <FormLabel>Password</FormLabel>
              <TextField
                sx={{
                  width: "100%",
                }}
                placeholder="Password"
                type="password"
                variant="outlined"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
              />
            </FormControl>

            <Button type="submit" variant="contained" fullWidth>
              Log in
            </Button>
          </Box>
        </Card>
      </Box>
    </>
  );
};

export default Login;
