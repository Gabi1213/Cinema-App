import { useEffect, useState } from "react";
import { getMovieInstancesByDate } from "../api/movieInstanceApi";
import MovieSchedule from "../components/MovieSchedule";
import DayTabs from "../components/DayTabs";

function SchedulePage() {
    const [selectedDate, setSelectedDate] = useState(() => {
      const today = new Date();
      return today.toISOString().split("T")[0];
    });
    const [instances, setInstances] = useState([]);

    useEffect(() => {
        getMovieInstancesByDate(selectedDate)
            .then(setInstances)
            .catch(console.error);
    }, [selectedDate]);

    return (
        <div className="schedule-page">
            <h2>PROGRAM</h2>

            <DayTabs selectedDate={selectedDate} onChange={setSelectedDate} />

            {instances.length === 0 && <p>Nu există program</p>}

            <MovieSchedule instances={instances} />
        </div>
    );
}

export default SchedulePage;