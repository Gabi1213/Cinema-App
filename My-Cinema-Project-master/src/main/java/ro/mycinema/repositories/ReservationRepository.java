package ro.mycinema.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import ro.mycinema.entities.Reservation;

import java.util.Optional;

@Repository
@Transactional
public interface ReservationRepository extends JpaRepository<Reservation,Long> {

    @Modifying
    @Transactional
    @Query(value = "DELETE FROM reservation WHERE id = :id", nativeQuery = true)
    void forceDelete(@Param("id") Long id);
    Optional<Reservation> findByPerson_IdAndMovieInstance_Id(Long personId, Long movieInstanceId);
}
