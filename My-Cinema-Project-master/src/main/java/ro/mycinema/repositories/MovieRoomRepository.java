package ro.mycinema.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ro.mycinema.entities.MovieRoom;

import java.util.List;

@Repository
public interface MovieRoomRepository extends JpaRepository<MovieRoom, Long> {

    List<MovieRoom> getMovieRoomsByCinema_Id(Long cinemaId);
}
