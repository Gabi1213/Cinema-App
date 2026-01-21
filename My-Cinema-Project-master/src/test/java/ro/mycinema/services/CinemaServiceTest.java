package ro.mycinema.services;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import ro.mycinema.entities.Cinema;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.repositories.CinemaRepository;
import ro.mycinema.services.impl.CinemaServiceImpl;

import java.util.Optional;

class CinemaServiceTest {

    @Mock
    private CinemaRepository cinemaRepository;

    @InjectMocks
    private CinemaServiceImpl cinemaService;

    private Cinema cinema;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        cinema = new Cinema();
        cinema.setId(1L);
        cinema.setName("Cinema 1");
        cinema.setAddress("cinema's address");
    }

    @Test
    void shouldReturnCinemaById() throws NotFoundException {
        // arrange
        Mockito.when(cinemaRepository.findById(1L))
                .thenReturn(Optional.of(cinema));

        // act
        Cinema cinemaById = cinemaService.getCinemaById(1L);

        // assert
        Assertions.assertThat(cinemaById).isNotNull();
    }

    @Test
    void shouldThrowNotFoundExceptionWhenCinemaById() {
        // arrange
        Mockito.when(cinemaRepository.findById(2L))
                .thenReturn(Optional.empty());

        // assert
        Assertions.assertThatThrownBy(() -> cinemaService.getCinemaById(2L))
                .isInstanceOf(NotFoundException.class);
    }

    @AfterEach
    void tearDown() {
        cinema = null;
    }
}
