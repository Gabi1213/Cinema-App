package ro.mycinema.services.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ro.mycinema.entities.Reservation;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.exceptions.BadRequestException;
import ro.mycinema.repositories.ReservationRepository;
import ro.mycinema.repositories.MovieInstanceRepository;
import ro.mycinema.services.ReservationService;

import java.util.List;
import java.util.Optional;
import java.util.logging.Logger;
import java.util.Set;
import java.util.LinkedHashSet;

@Service
public class ReservationServiceImpl implements ReservationService {

    @Autowired
    ReservationRepository reservationRepository;

    @Autowired
    MovieInstanceRepository movieInstanceRepository;

    private static final Logger logger = Logger.getLogger(ReservationServiceImpl.class.getName());

    private Set<String> parseTicketsToSet(String ticketsStr) {
        Set<String> set = new LinkedHashSet<>();
        if (ticketsStr == null || ticketsStr.trim().isEmpty()) {
            return set;
        }
        String[] parts = ticketsStr.split("\\s*,\\s*");
        for (String p : parts) {
            if (p != null) {
                String t = p.trim();
                if (!t.isEmpty()) {
                    set.add(t);
                }
            }
        }
        return set;
    }

    private String joinTicketsSet(Set<String> set) {
        if (set == null || set.isEmpty()) return null;
        StringBuilder sb = new StringBuilder();
        boolean first = true;
        for (String s : set) {
            if (!first) sb.append(',');
            sb.append(s);
            first = false;
        }
        return sb.toString();
    }


    private int countTickets(String ticketsStr) {
        return parseTicketsToSet(ticketsStr).size();
    }

    @Override
    public List<Reservation> getAllReservations() {
        logger.info("ReservationService getAllReservations method called");
        return reservationRepository.findAll();
    }

    @Override
    public Reservation getReservationById(Long id) throws NotFoundException {
        logger.info("ReservationService getReservationById method called for id " + id);
        return reservationRepository.findById(id).orElseThrow(() -> new NotFoundException(String.format("Reservation with id=%s was not found.", id)));
    }

    @Override
    public Reservation saveReservation(Reservation reservation) throws BadRequestException {
        logger.info("ReservationService saveReservation method called");

        if (reservation.getMovieInstance() == null || reservation.getMovieInstance().getId() == null) {
            throw new BadRequestException("Reservation must reference a movieInstance with an id");
        }

        if (reservation.getPerson() == null || reservation.getPerson().getId() == null) {
            throw new BadRequestException("Reservation must reference a person with an id");
        }

        Long movieInstanceId = reservation.getMovieInstance().getId();
        Long personId = reservation.getPerson().getId();

        MovieInstance movieInstance = movieInstanceRepository.findById(movieInstanceId)
                .orElseThrow(() -> new BadRequestException("MovieInstance with id=" + movieInstanceId + " not found"));

        Integer available = movieInstance.getAvailableSeats();
        if (available == null) {
            available = 0;
        }

        Set<String> requestedSet = parseTicketsToSet(reservation.getTickets());
        int requestedCount = requestedSet.size();

        if (requestedCount <= 0) {
            throw new BadRequestException("Number of tickets must be greater than 0");
        }

        Optional<Reservation> existingOpt = reservationRepository.findByPerson_IdAndMovieInstance_Id(personId, movieInstanceId);
        if (existingOpt.isPresent()) {
            Reservation existing = existingOpt.get();
            Set<String> existingSet = parseTicketsToSet(existing.getTickets());

            Set<String> merged = new LinkedHashSet<>(existingSet);
            merged.addAll(requestedSet);

            int previousCount = existingSet.size();
            int newCount = merged.size();
            int delta = newCount - previousCount;

            if (delta > 0 && available < delta) {
                throw new BadRequestException("Not enough available seats. Available=" + available + ", requested additional=" + delta);
            }

            existing.setTickets(joinTicketsSet(merged));
            movieInstance.setAvailableSeats(available - delta);
            movieInstanceRepository.save(movieInstance);

            return reservationRepository.save(existing);
        }

        if (available < requestedCount) {
            throw new BadRequestException("Not enough available seats. Available=" + available + ", requested=" + requestedCount);
        }

        reservation.setTickets(joinTicketsSet(requestedSet));

        movieInstance.setAvailableSeats(available - requestedCount);
        movieInstanceRepository.save(movieInstance);

        return reservationRepository.save(reservation);
    }

    @Transactional
    @Override
    public Reservation updateReservation(Reservation updatedReservation) throws BadRequestException {

        Reservation existing = reservationRepository.findById(updatedReservation.getId())
                .orElseThrow(() -> new BadRequestException("Reservation not found"));

        MovieInstance movieInstance = existing.getMovieInstance();

        Set<String> previousSet = parseTicketsToSet(existing.getTickets());
        Set<String> newSet = parseTicketsToSet(updatedReservation.getTickets());

        int delta = newSet.size() - previousSet.size();
        int available = movieInstance.getAvailableSeats();

        if (delta > 0 && available < delta) {
            throw new BadRequestException("Not enough available seats");
        }

        movieInstance.setAvailableSeats(available - delta);

        existing.setTickets(joinTicketsSet(newSet));

        return existing;
    }

@Override
@Transactional
public void deleteReservation(Long id) {
    logger.info("ReservationService deleteReservation method called for id " + id);

    reservationRepository.findById(id).ifPresent(existing -> {
        Optional.ofNullable(existing.getMovieInstance())
                .map(MovieInstance::getId)
                .flatMap(movieInstanceRepository::findById)
                .ifPresent(movieInstance -> {
                    int available = movieInstance.getAvailableSeats() != null ? movieInstance.getAvailableSeats() : 0;
                    int ticketsToRelease = countTickets(existing.getTickets());
                    movieInstance.setAvailableSeats(available + ticketsToRelease);
                    movieInstanceRepository.save(movieInstance);
                });


    });
    reservationRepository.forceDelete(id);
    reservationRepository.flush();   // 🔥 FORCE SQL
}
}
