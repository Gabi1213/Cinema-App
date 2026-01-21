import {useEffect, useState} from "react";

import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import {getCurrentUserId} from "../utils";
import {getPersonDetails, updatePersonDetails} from "../api/personApi";

export function ProfilePage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [personId, setPersonId] = useState(null);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError("");
            setSuccess("");

            try {
                const res = await getPersonDetails(getCurrentUserId());
                if (cancelled) return;

                setPersonId(res.id);
                setFullName(res.fullName ?? "");
                setPhone(res.phone ?? "");
                setEmail(res.email ?? "");

            } catch (e) {
                if (cancelled) return;
                const msg = e?.response?.data
                    ? String(e.response.data)
                    : e?.message ?? "Failed to load profile";
                setError(msg);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    async function onSave(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                id: personId,
                fullName: fullName.trim(),
                phone: phone.trim(),
                email: email.trim(),
                userId: getCurrentUserId()
            };

            if (!payload.fullName) {
                setError("Full name is required.");
                return;
            }

            const res = await updatePersonDetails(payload);

            setSuccess("Profile updated successfully.");
            setFullName(res.fullName ?? payload.fullName);
            setPhone(res.phone ?? payload.phone);
            setEmail(res.email ?? payload.email);
            window.location.reload(); 
        } catch (e) {
            const msg = e?.response?.data ? String(e.response.data) : e?.message ?? "Save failed";
            setError(msg);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <Box sx={{display: "flex", justifyContent: "center", py: 6}}>
                <CircularProgress/>
            </Box>
        );
    }

    return (
        <Paper sx={{p: {xs: 2, sm: 3}, maxWidth: 720, mx: "auto"}}>
            <Stack spacing={2} component="form" onSubmit={onSave}>
                <Typography variant="h5" fontWeight={800}>
                    Profile
                </Typography>

                <Typography variant="body2" sx={{opacity: 0.8}}>
                    Save your personal information. This is stored as a <b>Person</b> record in the backend.
                </Typography>

                {error && <Alert severity="error">{error}</Alert>}
                {success && <Alert severity="success">{success}</Alert>}

                <TextField
                    label="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    fullWidth
                    required
                />

                <TextField
                    label="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    fullWidth
                />

                <TextField
                    label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    fullWidth
                />

                <Stack direction={{xs: "column", sm: "row"}} spacing={1} justifyContent="flex-end">
                    <Button type="submit" variant="contained" disabled={saving} sx={{minWidth: 140}}>
                        Update
                    </Button>
                </Stack>
            </Stack>
        </Paper>
    );
}