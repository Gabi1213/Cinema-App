package ro.mycinema.services;

import ro.mycinema.entities.Reservation;
import ro.mycinema.exceptions.BadRequestException;
import ro.mycinema.exceptions.NotFoundException;

import java.util.List;


public interface ReservationService {

    List<Reservation> getAllReservations();

    Reservation getReservationById(Long id) throws NotFoundException;

    Reservation saveReservation(Reservation reservation) throws BadRequestException;

    Reservation updateReservation(Reservation updatedReservation) throws BadRequestException;

    void deleteReservation(Long id);
}
