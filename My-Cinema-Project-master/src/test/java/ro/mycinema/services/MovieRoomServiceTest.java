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
import ro.mycinema.entities.MovieRoom;
import ro.mycinema.repositories.MovieRoomRepository;
import ro.mycinema.services.impl.MovieRoomServiceImpl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class MovieRoomServiceTest {

    @Mock
    private MovieRoomRepository movieRoomRepository;

    @InjectMocks
    private MovieRoomServiceImpl movieRoomService;

    private List<MovieRoom> movieRooms;
    private Cinema cinema;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);

        movieRooms = new ArrayList<>();
        cinema = new Cinema();
        cinema.setId(2L);

        MovieRoom movieRoom = new MovieRoom();
        movieRoom.setId(2L);
        movieRoom.setCinema(cinema);

        movieRooms.add(movieRoom);
    }

    @Test
    public void shouldReturnMovieRoomByCinemaId() {
        // arrange
        Mockito.when(movieRoomRepository.getMovieRoomsByCinema_Id(2L))
                .thenReturn(movieRooms);

        // act
        List<MovieRoom> movieRoomsByCinemaId = movieRoomService.getAllMovieRoomsByCinemaId(2L);

        // assert
        Assertions.assertThat(movieRoomsByCinemaId).isNotNull();
        Assertions.assertThat(movieRoomsByCinemaId).hasSize(1);
    }

    @Test
    public void shouldReturnEmptyMovieRoomListWhenMovieRoomByCinemaId() {
        Mockito.when(movieRoomRepository.getMovieRoomsByCinema_Id(0L))
                .thenReturn(Collections.emptyList());

        List<MovieRoom> movieRoomsByCinemaId = movieRoomService.getAllMovieRoomsByCinemaId(0L);

        Assertions.assertThat(movieRoomsByCinemaId).isEmpty();
    }

    @AfterEach
    public void tearDown() {
        movieRooms = null;
    }
}
