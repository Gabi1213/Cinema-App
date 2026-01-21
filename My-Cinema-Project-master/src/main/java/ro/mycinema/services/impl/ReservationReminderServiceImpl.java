package ro.mycinema.services.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.entities.Reservation;
import ro.mycinema.services.MovieInstanceService;
import ro.mycinema.services.ReservationReminderService;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.logging.Logger;

@Service
public class ReservationReminderServiceImpl implements ReservationReminderService {

    @Autowired
    private MovieInstanceService movieInstanceService;

    @Autowired
    private JavaMailSender javaMailSender;

    private static final Logger logger = Logger.getLogger(ReservationReminderServiceImpl.class.getName());
    private static final SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");

    @Override
    public void sendReservationReminderMail(Reservation reservation) throws MessagingException {

        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        String html = "<html>" +
                "<body>" +
                "<h2>🔔 Reservation Reminder</h2>" +
                "<p>Hello <b>" + reservation.getPerson().getFullName() + "</b>,</p>" +
                "<p>You have a reservation today at <b>" + reservation.getMovieInstance().getCinema().getName() + "</b>.</p>" +
                "<ul>" +
                "<li>Movie: <b>" + reservation.getMovieInstance().getMovie().getTitle() + "</b></li>" +
                "<li>Start time: <b>" + reservation.getMovieInstance().getStartDate().substring(11) + "</b></li>" +
                "<li>Tickets: <b>" + reservation.getTickets() + "</b></li>" +
                "</ul>" +
                "<p>Enjoy your movie! 🍿</p>" +
                "</body>" +
                "</html>";

        String to = reservation.getPerson().getEmail();
        String subject = "Your reservation today - " + reservation.getMovieInstance().getMovie().getTitle();

        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(html, true); // HTML = true

        javaMailSender.send(message);

        logger.info("Email trimis către " + to + " cu subiectul \"" + subject + "\"");
    }

    @Override
    @Scheduled(cron = "0 0 7 * * *") // rulează zilnic la 7 dimineața
    public void sendReservationMailsForToday() throws MessagingException {
        String today = dateFormat.format(new Date());

        for (MovieInstance instance : movieInstanceService.getMovieInstanceByStartDate(today)) {
            for (Reservation reservation : instance.getReservations()) {
                sendReservationReminderMail(reservation);
            }
        }

        logger.info("Toate emailurile pentru rezervările de azi au fost trimise.");
    }
}
