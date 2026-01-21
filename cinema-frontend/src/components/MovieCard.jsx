import { useState } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";

import SelectSeatModal from "./SelectSeatModal";

export default function MovieCard({ movieTitle, data }) {
  const [open, setOpen] = useState(false);
  const [instance, setInstance] = useState(null);

  return (
    <>
      <Card sx={{ display: "flex", mb: 2 }}>
        {/* Local image */}
        <CardMedia
          component="img"
          sx={{ width: 160 }}
          image={data.movie?.id ? `/images/${data.movie.id}.png` : "/images/movie-placeholder.png"}
          alt={movieTitle}
        />

        <CardContent sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            {movieTitle}
          </Typography>

          {data.movie && (
            <Stack spacing={1} sx={{ mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {data.movie.description}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                ⏱ {data.movie.durationMinutes} min
              </Typography>
            </Stack>
          )}

          {/* Showtimes */}
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {data.instances.map((inst) => (
              <Chip
                key={inst.id}
                label={inst.startDate?.split(" ")[1]?.slice(0, 5)}
                clickable
                color="primary"
                variant="outlined"
                onClick={() => {
                    setOpen(true);
                    setInstance(inst);
                }}
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>

      <SelectSeatModal
        open={open}
        onClose={() => {
            setOpen(false);
            setInstance(null);
        }}
        movieTitle={movieTitle}
        instance={instance}
      />
    </>
  );
}
