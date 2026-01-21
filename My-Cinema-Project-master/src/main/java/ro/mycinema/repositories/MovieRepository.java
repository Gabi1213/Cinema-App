package ro.mycinema.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ro.mycinema.entities.Movie;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
}
