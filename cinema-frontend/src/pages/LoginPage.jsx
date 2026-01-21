import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { loginApi } from "../api/authApi";
import { setCurrentUserId, setToken } from "../utils";

import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress, Link } from "@mui/material";

export function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const from = location.state?.from?.pathname || "/dashboard";

    async function onSubmit(e) {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { token, userId } = await loginApi({ username, password });
            setToken(token);
            setCurrentUserId(userId);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err?.message ?? "Login failed");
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
                    width: 420,
                    maxWidth: '100%',
                    p: 4,
                    borderRadius: 3,
                }}
            >
                <Typography variant="h5" component="h1" fontWeight={900} gutterBottom>
                    Sign in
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
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError(null);
                        }}
                        fullWidth
                        autoComplete="current-password"
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading || !username || !password}
                        sx={{ py: 1.25 }}
                    >
                        {loading ? <CircularProgress size={20} color="inherit" /> : 'Sign in'}
                    </Button>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    No account?{' '}
                    <Link component={RouterLink} to="/register" underline="hover">
                        Register
                    </Link>
                </Typography>
            </Paper>
        </Box>
    );
}