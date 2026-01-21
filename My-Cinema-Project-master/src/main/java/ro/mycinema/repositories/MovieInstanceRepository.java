package ro.mycinema.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ro.mycinema.entities.MovieInstance;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MovieInstanceRepository extends JpaRepository<MovieInstance, Long> {

}
