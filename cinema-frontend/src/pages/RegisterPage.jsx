import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { registerApi, loginApi } from "../api/authApi";
import { setToken } from "../utils";

import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress, Link } from "@mui/material";

export function RegisterPage() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    async function onSubmit(e) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await registerApi({ username, email, password });

            navigate("/login", { replace: true });
        } catch (err) {
            setError(err?.message ?? "Register failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                p: 2,
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    width: 480,
                    maxWidth: '100%',
                    p: 4,
                    borderRadius: 3,
                }}
            >
                <Typography variant="h5" component="h1" fontWeight={900} gutterBottom>
                    Create account
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                        An error occurred
                    </Alert>
                )}

                <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'grid', gap: 2 }}>
                    <TextField
                        label="Username"
                        value={username}
                        onChange={(e) => {
                            setUsername(e.target.value);
                            if (error) setError(null);
                        }}
                        fullWidth
                        autoComplete="username"
                    />

                    <TextField
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError(null);
                        }}
                        fullWidth
                        autoComplete="email"
                    />

                    <TextField
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError(null);
                        }}
                        fullWidth
                        autoComplete="new-password"
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading || !username || !email || !password}
                        sx={{ py: 1.25 }}
                    >
                        {loading ? <CircularProgress size={20} color="inherit" /> : 'Create account'}
                    </Button>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Already have an account?{' '}
                    <Link component={RouterLink} to="/login" underline="hover">
                        Login
                    </Link>
                </Typography>
            </Paper>
        </Box>
    );
}