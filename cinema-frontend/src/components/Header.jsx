import {useEffect, useMemo, useState} from "react";
import {Link as RouterLink, useNavigate} from "react-router-dom";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import Button from "@mui/material/Button";

import {
    clearLocalStorage,
    getCurrentCinemaId, getCurrentCinemaName,
    getCurrentUserId,
    setCurrentCinemaId,
    setCurrentCinemaName
} from "../utils.js";
import {getPersonDetails} from "../api/personApi.js";
import {getAllCinemas} from "../api/cinemaApi.js";

function Header() {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [fullName, setFullName] = useState("");
    const [cinemas, setCinemas] = useState([]);
    const [cinemaAnchorEl, setCinemaAnchorEl] = useState(null);
    const [selectedCinema, setSelectedCinema] = useState(
        localStorage.getItem("selected_cinema_name") || ""
    );

    useEffect(() => {
        let cancelled = false;

        async function load() {

            try {
                const res = await getPersonDetails(getCurrentUserId());
                if (cancelled) return;

                setFullName(res.fullName ?? "Guest User");

            } catch (e) {
                console.error('Error loading getPersonDetails', e)
            }

            try {
                const res = await getAllCinemas();
                if (cancelled) return;

                setCinemas(res);
                if(!getCurrentCinemaId() && !getCurrentCinemaName()) {
                    setCurrentCinemaId(res[0].id);
                    setCurrentCinemaName(res[0].name);
                }

            } catch (e) {
                console.error('Error getAllCinemas', e)
            }

        }

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    const initials = useMemo(() => {
        const u = (fullName || "").trim();
        if (!u) return "?";
        return u
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase())
            .join("");
    }, [fullName]);

    const open = Boolean(anchorEl);

    function handleOpenMenu(event) {
        setAnchorEl(event.currentTarget);
    }

    function handleCloseMenu() {
        setAnchorEl(null);
    }

    function goProfile() {
        handleCloseMenu();
        navigate("/profile");
    }

    function logout() {
        handleCloseMenu();
        clearLocalStorage();
        navigate("/login", {replace: true});
    }

    return (
        <AppBar position="sticky" elevation={0} sx={{borderBottom: "1px solid", borderColor: "divider"}}>
            <Toolbar sx={{display: "flex", gap: 2}}>
                <Typography
                    component={RouterLink}
                    to="/dashboard"
                    variant="h6"
                    sx={{
                        textDecoration: "none",
                        color: "inherit",
                        fontWeight: 800,
                        letterSpacing: 0.6,
                    }}
                >
                    MY CINEMA
                </Typography>

                <Box sx={{flex: 1}}/>

                <Box sx={{minWidth: 200, display: {xs: "none", sm: "block"}}}>
                    <Tooltip title="Select cinema">
                        <Button
                            color="inherit"
                            onClick={(e) => setCinemaAnchorEl(e.currentTarget)}
                            sx={{
                                textTransform: "none",
                                opacity: 0.85,
                                justifyContent: "flex-start",
                            }}
                        >
                            {selectedCinema || (cinemas.length > 0 ? cinemas[0].name : "Select cinema")}
                        </Button>
                    </Tooltip>
                </Box>

                <Menu
                    anchorEl={cinemaAnchorEl}
                    open={Boolean(cinemaAnchorEl)}
                    onClose={() => setCinemaAnchorEl(null)}
                    anchorOrigin={{vertical: "bottom", horizontal: "left"}}
                    transformOrigin={{vertical: "top", horizontal: "left"}}
                >
                    {cinemas.map((cinema) => (
                        <MenuItem
                            key={cinema.id}
                            onClick={() => {
                                setSelectedCinema(cinema.name);
                                localStorage.setItem("selected_cinema_id", cinema.id);
                                localStorage.setItem("selected_cinema_name", cinema.name);
                                setCinemaAnchorEl(null);
                                window.location.reload();
                            }}
                        >
                            {cinema.name}
                        </MenuItem>
                    ))}
                </Menu>

                <Tooltip title="Account">
                    <Button
                        onClick={handleOpenMenu}
                        color="inherit"
                        sx={{
                            textTransform: "none",
                            borderRadius: 999,
                            px: 1,
                            gap: 1,
                            "&:hover": {backgroundColor: "action.hover"},
                        }}
                        startIcon={
                            <IconButton
                                size="small"
                                sx={{
                                    p: 0.5,
                                    backgroundColor: "action.selected",
                                    "&:hover": {backgroundColor: "action.selected"}
                                }}
                            >
                                <Avatar sx={{width: 28, height: 28, fontSize: 12}}>{initials}</Avatar>
                            </IconButton>
                        }
                    >
                        <Box sx={{display: {xs: "none", sm: "block"}, fontWeight: 600}}>{fullName}</Box>
                    </Button>
                </Tooltip>

                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleCloseMenu}
                    anchorOrigin={{vertical: "bottom", horizontal: "right"}}
                    transformOrigin={{vertical: "top", horizontal: "right"}}
                    PaperProps={{
                        elevation: 8,
                        sx: {
                            mt: 1,
                            borderRadius: 2,
                            minWidth: 180,
                            overflow: "visible",
                            "&:before": {
                                content: '""',
                                position: "absolute",
                                top: 0,
                                right: 14,
                                width: 10,
                                height: 10,
                                bgcolor: "background.paper",
                                transform: "translateY(-50%) rotate(45deg)",
                                zIndex: 0,
                            },
                        },
                    }}
                >
                    <MenuItem onClick={goProfile}>Profile</MenuItem>
                    <MenuItem onClick={logout}>Logout</MenuItem>
                </Menu>
            </Toolbar>
        </AppBar>
    );
}

export default Header;
