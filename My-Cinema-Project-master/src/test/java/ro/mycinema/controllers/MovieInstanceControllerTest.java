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
import ro.mycinema.dtos.MovieInstanceDto;
import ro.mycinema.entities.Cinema;
import ro.mycinema.entities.Movie;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.entities.MovieRoom;
import ro.mycinema.services.impl.MovieInstanceServiceImpl;

import java.net.URISyntaxException;

public class MovieInstanceControllerTest {

    @Mock
    private MovieInstanceServiceImpl movieInstanceService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private MovieInstanceController movieInstanceController;

    private MovieInstance movieInstance = new MovieInstance();
    private MovieInstanceDto movieInstanceDto = new MovieInstanceDto();

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.initMocks(this);

        Cinema cinema = new Cinema();
        cinema.setId(1L);

        MovieRoom movieRoom = new MovieRoom();
        movieRoom.setId(1L);

        Movie movie = new Movie();
        movie.setId(1L);

        movieInstance = new MovieInstance();
        movieInstance.setId(1L);
        movieInstance.setAvailableSeats(35);
        movieInstance.setCinema(cinema);
        movieInstance.setMovie_room(movieRoom);
        movieInstance.setMovie(movie);
        movieInstance.setStartDate("4/11/2019 6PM");
        movieInstance.setEndDate("4/11/2019 8PM");

        movieInstanceDto = new MovieInstanceDto();
        movieInstanceDto.setId(1L);
        movieInstanceDto.setAvailableSeats(35);
        movieInstanceDto.setCinema_id(1L);
        movieInstanceDto.setMovie_room_id(1L);
        movieInstanceDto.setMovie_id(1L);
        movieInstanceDto.setStartDate("4/11/2019 6PM");
        movieInstanceDto.setEndDate("4/11/2019 8PM");
    }

    @Test
    public void shouldReturnResponseEntityForSave() throws URISyntaxException {
        // arrange
        Mockito.when(movieInstanceService.saveMovieInstance(movieInstance)).thenReturn(movieInstance);
        Mockito.when(modelMapper.map(movieInstanceDto, MovieInstance.class)).thenReturn(movieInstance);
        // act
        ResponseEntity<MovieInstance> movieResponseEntity = movieInstanceController.saveMovieInstance(movieInstanceDto);
        // assert
        Assertions.assertThat(movieResponseEntity).isNotNull();
        Assertions.assertThat(movieResponseEntity.getBody()).isEqualToComparingFieldByFieldRecursively(movieInstance);
        Assertions.assertThat(movieResponseEntity.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Assertions.assertThat(movieResponseEntity.getHeaders().getLocation().toString()).isEqualTo("/api/movie-instances/" + movieInstance.getId());
    }

    @AfterEach
    public void tearDown() {
        movieInstance = null;
        movieInstanceDto = null;
    }
}
