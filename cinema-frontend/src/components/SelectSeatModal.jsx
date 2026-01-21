import {useEffect, useMemo, useState} from "react";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";

import {getMovieRoomById} from "../api/movieRoomApi";
import {createReservation, deleteReservation, getAllReservations, updateReservation} from "../api/reservationApi";
import {SeatGridTwoRows} from "./SeatGridTwoRows.jsx";

function formatTime(startDate) {
    // "2026-01-12 13:02" -> "13:02"
    return startDate?.split(" ")?.[1]?.slice(0, 5) || "";
}

function formatDate(startDate) {
    // "2026-01-12 13:02" -> "2026-01-12"
    return startDate?.split(" ")?.[0] || "";
}

function getCustomerId() {
    // In your app, Profile saves the created Person id as person_id.
    // Reservation expects customer_id.
    const raw = localStorage.getItem("current_user_id");
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
}

export default function SelectSeatModal({open, onClose, movieTitle, instance}) {
    const [roomLoading, setRoomLoading] = useState(false);
    const [room, setRoom] = useState(null);

    // takenSeats is a Map<number, { customerId: number, reservationId: number }>
    const [takenSeats, setTakenSeats] = useState(new Map());

    // actionMode locks the user into a single action per modal session: "book" or "delete"
    const [actionMode, setActionMode] = useState(null); // null | "book" | "delete"
    const [reservationsLoading, setReservationsLoading] = useState(false);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedSeats, setSelectedSeats] = useState([]); // seat numbers

    // If the user unselects everything, revert back to initial state (no locked mode)
    useEffect(() => {
        if (selectedSeats.length === 0) setActionMode(null);
    }, [selectedSeats.length]);

    const availableSeats = instance?.availableSeats ?? 0;
    const capacity = room?.capacity ?? 0;

    const seats = useMemo(() => {
        if (!capacity) return [];
        return Array.from({length: capacity}, (_, i) => i + 1);
    }, [capacity]);

    useEffect(() => {
        if (!open) return;

        // reset state when opening / switching instance
        setError("");
        setSuccess("");
        setSelectedSeats([]);
        setActionMode(null);
        setRoom(null);
        setTakenSeats(new Map());

        const roomId = instance?.movie_room_id;
        if (!roomId) return;

        let cancelled = false;

        const instanceId = instance?.id;
        if (instanceId) {
            (async () => {
                try {
                    setReservationsLoading(true);
                    const reservations = await getAllReservations();

                    // Collect seats already reserved for this movie instance
                    const seatsMap = new Map();
                    for (const r of reservations || []) {
                        if (r?.movie_instance_id !== instanceId) continue;

                        const ticketsStr = r?.tickets;
                        if (!ticketsStr || typeof ticketsStr !== "string") continue;

                        // "24,25" -> [24,25]
                        const parts = ticketsStr
                            .split(",")
                            .map((p) => p.trim())
                            .filter(Boolean)
                            .map((p) => Number(p))
                            .filter((n) => Number.isFinite(n));

                        for (const s of parts) seatsMap.set(s, { customerId: r.customer_id, reservationId: r.id });
                    }

                    if (!cancelled) setTakenSeats(seatsMap);
                } catch (e) {
                    // Non-fatal; seat availability may still work via availableSeats
                    console.error("Failed to load reservations", e);
                } finally {
                    if (!cancelled) setReservationsLoading(false);
                }
            })();
        }

        (async () => {
            try {
                setRoomLoading(true);
                const res = await getMovieRoomById(roomId);
                if (!cancelled) setRoom(res);
            } catch (e) {
                if (!cancelled) {
                    const msg = e?.response?.data ? String(e.response.data) : e?.message ?? "Failed to load room";
                    setError(msg);
                }
            } finally {
                if (!cancelled) setRoomLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [open, instance?.movie_room_id, instance?.id]);

    function toggleSeat(seatNumber) {
        const currentCustomerId = getCustomerId();
        const info = takenSeats?.get ? takenSeats.get(seatNumber) : undefined;
        const ownerId = info?.customerId;
        const isTaken = ownerId != null;
        const isMine = isTaken && ownerId === currentCustomerId;

        // Decide mode on first action
        if (!actionMode) {
            if (isMine) setActionMode("delete");
            else setActionMode("book");
        }

        const effectiveMode = actionMode || (isMine ? "delete" : "book");

        // Enforce mode
        if (effectiveMode === "book") {
            if (isTaken) {
                if (isMine) setError("You already own this seat.");
                else setError("That seat is already reserved.");
                return;
            }
        }

        if (effectiveMode === "delete") {
            if (!isMine) {
                setError("You can only delete seats that belong to you.");
                return;
            }
        }

        setError("");
        setSuccess("");

        setSelectedSeats((prev) => {
            const exists = prev.includes(seatNumber);
            if (exists) return prev.filter((s) => s !== seatNumber);

            // Booking limit only applies in book mode
            if (effectiveMode === "book" && availableSeats > 0 && prev.length >= availableSeats) {
                setError(`Only ${availableSeats} seat(s) available for this show.`);
                return prev;
            }

            return [...prev, seatNumber];
        });
    }

    async function onBookConfirm() {
        setError("");
        setSuccess("");

        if (!instance?.id) {
            setError("Missing movie instance.");
            return;
        }

        const customerId = getCustomerId();
        if (!customerId) {
            setError("No customer id found. Please complete your Profile first.");
            return;
        }

        if (selectedSeats.length === 0) {
            setError("Please select at least one seat.");
            return;
        }

        try {
            setSaving(true);

            await createReservation({
                tickets: selectedSeats.slice().sort((a, b) => a - b).join(","),
                customer_id: customerId,
                movie_instance_id: instance.id,
            });

            setSuccess("Reservation created successfully!");

            // Update reserved seats UI immediately: mark these seats with the current customer id
            setTakenSeats((prev) => {
                const next = new Map(prev);
                // We don't have the new reservation id here without re-fetching; keep reservationId undefined.
                // The next modal open will refresh with accurate reservation ids.
                for (const s of selectedSeats) next.set(s, { customerId, reservationId: undefined });
                return next;
            });

            // Clear selection after successful booking
            setSelectedSeats([]);

            // Optional: close automatically after a short delay
            // setTimeout(onClose, 700);
        } catch (e) {
            const msg = e?.response?.data ? String(e.response.data) : e?.message ?? "Reservation failed";
            setError(msg);
        } finally {
            setSaving(false);
        }
    }

    async function onDeleteConfirm() {
        setError("");
        setSuccess("");

        if (!instance?.id) {
            setError("Missing movie instance.");
            return;
        }

        const customerId = getCustomerId();
        if (!customerId) {
            setError("No customer id found. Please complete your Profile first.");
            return;
        }

        if (selectedSeats.length === 0) {
            setError("Please select at least one seat to delete.");
            return;
        }

        // Ensure all selected seats belong to current user
        for (const s of selectedSeats) {
            const info = takenSeats.get(s);
            if (!info || info.customerId !== customerId) {
                setError("You can only delete seats that belong to you.");
                return;
            }
        }

        try {
            setSaving(true);

            // Load all reservations (we need the full ticket strings to remove selected seats)
            const reservations = await getAllReservations();

            const selectedSet = new Set(selectedSeats);

            // Process reservations for this instance that belong to the current user
            const myInstanceReservations = (reservations || []).filter(
                (r) => r?.movie_instance_id === instance.id && r?.customer_id === customerId
            );

            // Group selected seats by reservation
            const seatsByReservationId = new Map();
            for (const s of selectedSeats) {
                const info = takenSeats.get(s);
                const rid = info?.reservationId;
                if (!rid) continue;
                if (!seatsByReservationId.has(rid)) seatsByReservationId.set(rid, []);
                seatsByReservationId.get(rid).push(s);
            }

            for (const r of myInstanceReservations) {
                const rid = r?.id;
                if (!rid || !seatsByReservationId.has(rid)) continue;

                const ticketsStr = r?.tickets || "";
                const remaining = ticketsStr
                    .split(",")
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((p) => Number(p))
                    .filter((n) => Number.isFinite(n) && !selectedSet.has(n));

                if (remaining.length === 0) {
                    await deleteReservation(rid);
                } else {
                    await updateReservation(rid, {
                        tickets: remaining.slice().sort((a, b) => a - b).join(","),
                        customer_id: r.customer_id,
                        movie_instance_id: r.movie_instance_id,
                    });
                }
            }

            setSuccess("Seat(s) deleted successfully!");

            // Update UI: remove deleted seats from takenSeats map
            setTakenSeats((prev) => {
                const next = new Map(prev);
                for (const s of selectedSeats) next.delete(s);
                return next;
            });

            setSelectedSeats([]);
            setActionMode(null);
        } catch (e) {
            const msg = e?.response?.data ? String(e.response.data) : e?.message ?? "Delete failed";
            setError(msg);
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden",
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    background: (theme) =>
                        `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    color: "primary.contrastText",
                }}
            >
                <Box>
                    <DialogTitle sx={{p: 0, fontWeight: 900, lineHeight: 1.1}}>
                        {movieTitle}
                    </DialogTitle>

                    <Box sx={{mt: 0.75, display: "flex", gap: 1, flexWrap: "wrap"}}>
                        {instance?.startDate && (
                            <Chip
                                size="small"
                                label={`${formatDate(instance.startDate)} • ${formatTime(instance.startDate)}`}
                                sx={{
                                    bgcolor: "rgba(255,255,255,0.18)",
                                    color: "inherit",
                                    "& .MuiChip-label": {fontWeight: 800},
                                }}
                            />
                        )}

                        {room?.name && (
                            <Chip
                                size="small"
                                label={`Room: ${room.name}`}
                                sx={{
                                    bgcolor: "rgba(255,255,255,0.18)",
                                    color: "inherit",
                                    "& .MuiChip-label": {fontWeight: 800},
                                }}
                            />
                        )}

                        <Chip
                            size="small"
                            label={
                                reservationsLoading
                                    ? `Checking seats…`
                                    : `${availableSeats} available • ${takenSeats.size} reserved`
                            }
                            sx={{
                                bgcolor: "rgba(255,255,255,0.18)",
                                color: "inherit",
                                "& .MuiChip-label": {fontWeight: 800},
                            }}
                        />
                    </Box>
                </Box>

                <IconButton onClick={onClose} sx={{color: "inherit"}}>
                    <CloseIcon/>
                </IconButton>
            </Box>

            {/* Content */}
            <DialogContent sx={{py: 3}}>
                {error && (
                    <Alert severity="error" sx={{mb: 2}}>
                        {error}
                    </Alert>
                )}
                {success && (
                    <Alert severity="success" sx={{mb: 2}}>
                        {success}
                    </Alert>
                )}

                <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, gap: 2}}>
                    <Typography variant="h6" fontWeight={900}>
                        Choose your seats
                    </Typography>

                    {roomLoading ? (
                        <Box sx={{display: "flex", alignItems: "center", gap: 1}}>
                            <CircularProgress size={18}/>
                            <Typography variant="body2" sx={{opacity: 0.85}}>
                                Loading room…
                            </Typography>
                        </Box>
                    ) : (
                        <Typography variant="body2" sx={{opacity: 0.85}}>
                            Capacity: <b>{capacity || "–"}</b>
                        </Typography>
                    )}
                </Box>

                <Divider sx={{mb: 2}}/>

                {!roomLoading && capacity === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Room info is not available yet.
                    </Typography>
                ) : (
                    <>
                        {/* Screen */}
                        <Box
                            sx={{
                                mb: 2,
                                px: 2,
                                py: 1,
                                borderRadius: 2,
                                bgcolor: "action.hover",
                                textAlign: "center",
                                fontWeight: 900,
                                letterSpacing: 1,
                                userSelect: "none",
                            }}
                        >
                            SCREEN
                        </Box>

                        {/* Seat grid (2 rows with an aisle in the middle) */}
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 1.5,
                            }}
                        >
                            <SeatGridTwoRows
                                seats={seats}
                                selectedSeats={selectedSeats}
                                takenSeats={takenSeats}
                                availableSeats={availableSeats}
                                onToggleSeat={toggleSeat}
                                currentCustomerId={getCustomerId()}
                                actionMode={actionMode}
                            />
                        </Box>

                        {/* Selection summary */}
                        <Box
                            sx={{
                                mt: 2,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: 1,
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Selected tickets: <b>{selectedSeats.length}</b>
                            </Typography>

                            <Box sx={{display: "flex", gap: 1, flexWrap: "wrap"}}>
                                {selectedSeats.slice(0, 12).map((s) => (
                                    <Chip key={s} label={`Seat ${s}`} size="small"/>
                                ))}
                                {selectedSeats.length > 12 && (
                                    <Chip label={`+${selectedSeats.length - 12}`} size="small"/>
                                )}
                            </Box>
                        </Box>
                    </>
                )}
            </DialogContent>

            {/* Actions */}
            <DialogActions sx={{px: 3, pb: 2, display: "flex", justifyContent: "space-between"}}>
                <Button onClick={onClose} variant="outlined">
                    Cancel
                </Button>

                <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                        onClick={onDeleteConfirm}
                        variant="outlined"
                        color="error"
                        disabled={saving || selectedSeats.length === 0 || actionMode !== "delete"}
                    >
                        {saving
                            ? "Deleting…"
                            : `Delete ${selectedSeats.length || ""} seat${selectedSeats.length === 1 ? "" : "s"}`}
                    </Button>

                    <Button
                        onClick={onBookConfirm}
                        variant="contained"
                        disabled={saving || selectedSeats.length === 0 || availableSeats === 0 || actionMode === "delete"}
                    >
                        {saving
                            ? "Booking…"
                            : `Book ${selectedSeats.length || ""} ticket${selectedSeats.length === 1 ? "" : "s"}`}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}