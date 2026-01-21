package ro.mycinema.controllers;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import ro.mycinema.dtos.ReservationDto;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.entities.Person;
import ro.mycinema.entities.Reservation;
import ro.mycinema.exceptions.BadRequestException;
import ro.mycinema.services.impl.ReservationServiceImpl;

import java.net.URISyntaxException;

public class ReservationControllerTest {

    @Mock
    private ReservationServiceImpl reservationService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private ReservationController reservationController;

    private Reservation reservation = new Reservation();
    private ReservationDto reservationDto = new ReservationDto();

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.initMocks(this);

        Person person = new Person();
        person.setId(1L);

        MovieInstance movieInstance = new MovieInstance();
        movieInstance.setId(1L);

        reservation = new Reservation();
        reservation.setId(1L);
        reservation.setTickets("2");
        reservation.setPerson(person);
        reservation.setMovieInstance(movieInstance);

        reservationDto = new ReservationDto();
        reservationDto.setId(1L);
        reservationDto.setTickets("2");
        reservationDto.setCustomer_id(person.getId());
        reservationDto.setMovie_instance_id(movieInstance.getId());
    }

    @Test
    public void shouldReturnResponseEntityForSave() throws URISyntaxException, BadRequestException {
        // arrange
        Mockito.when(reservationService.saveReservation(reservation)).thenReturn(reservation);
        Mockito.when(modelMapper.map(reservationDto, Reservation.class)).thenReturn(reservation);
        // act
        ResponseEntity<Reservation> movieResponseEntity = reservationController.saveReservation(reservationDto);
        // assert
        Assertions.assertThat(movieResponseEntity).isNotNull();
        Assertions.assertThat(movieResponseEntity.getBody()).isEqualToComparingFieldByFieldRecursively(reservation);
        Assertions.assertThat(movieResponseEntity.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Assertions.assertThat(movieResponseEntity.getHeaders().getLocation().toString()).isEqualTo("/api/reservations/" + reservation.getId());
    }

    @AfterEach
    public void tearDown() {
        reservation = null;
        reservationDto = null;
    }
}
