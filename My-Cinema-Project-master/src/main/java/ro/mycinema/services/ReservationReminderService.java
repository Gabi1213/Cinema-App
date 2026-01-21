package ro.mycinema.services;

import ro.mycinema.entities.Reservation;

import javax.mail.MessagingException;

public interface ReservationReminderService {

    void sendReservationReminderMail(Reservation reservation) throws MessagingException;

    void sendReservationMailsForToday() throws MessagingException;
}
