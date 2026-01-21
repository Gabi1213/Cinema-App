import { useEffect, useMemo, useState } from "react";
import MovieCard from "./MovieCard.jsx";
import { getMovieById } from "../api/movieApi";
import {getCurrentCinemaId} from "../utils.js";

function MovieSchedule({ instances }) {
  const [movies, setMovies] = useState({});

  // Instances are already filtered server-side by selected cinema (movieApi.js)
  const filteredInstances = useMemo(() => {
    if (!instances || instances.length === 0) return [];

    const selectedCinemaIdRaw = getCurrentCinemaId();
    if (!selectedCinemaIdRaw) return instances;

    // Support both numeric and string ids
    const selectedCinemaIdNum = Number(selectedCinemaIdRaw);

    return instances.filter((inst) => {
      const instCinemaId = inst?.cinema_id;
      if (instCinemaId == null) return false;

      // If either side isn't a valid number, fall back to string comparison
      const instCinemaIdNum = Number(instCinemaId);
      if (Number.isNaN(selectedCinemaIdNum) || Number.isNaN(instCinemaIdNum)) {
        return String(instCinemaId) === String(selectedCinemaIdRaw);
      }

      return instCinemaIdNum === selectedCinemaIdNum;
    });
  }, [instances]);

  // Compute unique movie ids only from what we will display
  const uniqueMovieIds = useMemo(() => {
    const ids = new Set();
    for (const inst of filteredInstances) {
      if (inst?.movie_id != null) ids.add(inst.movie_id);
    }
    return Array.from(ids);
  }, [filteredInstances]);

  useEffect(() => {
    if (uniqueMovieIds.length === 0) return;

    // Fetch only movies we don't already have
    const missingIds = uniqueMovieIds.filter((id) => movies[id] == null);
    if (missingIds.length === 0) return;

    (async () => {
      try {
        const results = await Promise.all(
          missingIds.map(async (id) => {
            const movie = await getMovieById(id);
            return { id, movie };
          })
        );

        setMovies((prev) => {
          const next = { ...prev };
          for (const { id, movie } of results) {
            next[id] = movie;
          }
          return next;
        });
      } catch (e) {
        console.error("Error loading movies", e);
      }
    })();
    // NOTE: we intentionally do NOT depend on `movies` to avoid refetch loops.
    // Missing IDs are computed from the current `movies` value at render time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uniqueMovieIds]);

  // Group instances by movie title (memoized)
  const grouped = useMemo(() => {
    const acc = {};

    for (const inst of filteredInstances) {
      const movie = movies[inst.movie_id];
      const title = movie?.title || "Film necunoscut";

      if (!acc[title]) {
        acc[title] = { movie, instances: [] };
      }

      acc[title].instances.push(inst);
    }

    return acc;
  }, [filteredInstances, movies]);

  if (!filteredInstances || filteredInstances.length === 0) {
    return (
      <div className="movie-schedule">
        <div style={{ opacity: 0.75, padding: 8 }}>No schedules for this cinema/day.</div>
      </div>
    );
  }

  return (
    <div className="movie-schedule">
      {Object.entries(grouped).map(([title, data]) => (
        <MovieCard key={title} movieTitle={title} data={data} />
      ))}
    </div>
  );
}

export default MovieSchedule;
