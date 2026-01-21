package ro.mycinema.services;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import ro.mycinema.entities.Reservation;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.repositories.ReservationRepository;
import ro.mycinema.services.impl.ReservationServiceImpl;

import java.util.Optional;

class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private ReservationServiceImpl reservationService;

    private Reservation reservation;

    private AutoCloseable mocks;

    @BeforeEach
    void setUp() {
        mocks = MockitoAnnotations.openMocks(this);

        reservation = new Reservation();
        reservation.setId(1L);
    }

    @Test
    void shouldReturnReservationById() throws NotFoundException {
        // arrange
        Mockito.when(reservationRepository.findById(1L))
                .thenReturn(Optional.of(reservation));

        // act
        Reservation result = reservationService.getReservationById(1L);

        // assert
        Assertions.assertThat(result).isNotNull();
    }

    @Test
    void shouldThrowNotFoundExceptionWhenReservationById() {
        // arrange
        Mockito.when(reservationRepository.findById(0L))
                .thenReturn(Optional.empty());

        // assert
        Assertions.assertThatThrownBy(() ->
                reservationService.getReservationById(0L)
        ).isInstanceOf(NotFoundException.class);
    }

    @AfterEach
    void tearDown() throws Exception {
        mocks.close();
        reservation = null;
    }
}
