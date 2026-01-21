package ro.mycinema.controllers;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.mycinema.dtos.MovieRoomDto;
import ro.mycinema.entities.MovieRoom;
import ro.mycinema.exceptions.BadRequestException;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.services.MovieRoomService;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@RestController
@RequestMapping(value = "api/movie-room")
public class MovieRoomController {

    @Autowired
    MovieRoomService movieRoomService;

    @Autowired
    private ModelMapper modelMapper;

    private static final Logger logger = Logger.getLogger(MovieRoomController.class.getName());

    @GetMapping
    public List<MovieRoomDto> getAllMovieRooms() {
        logger.info("MovieRoomController getAllMovieRooms method called");
        List<MovieRoomDto> movieRoomDtos = new ArrayList<>();

        for (MovieRoom entity : movieRoomService.getAllMovieRooms()) {
            MovieRoomDto map = modelMapper.map(entity, MovieRoomDto.class);
            movieRoomDtos.add(map);
        }
        return movieRoomDtos;
    }

    @GetMapping(value = "/filter/{cinemaId}")
    public List<MovieRoomDto> getAllMovieRoomsByCinemaId(@PathVariable Long cinemaId) {
        logger.info("MovieRoomController getAllMovieRoomsByCinemaId method called with id " + cinemaId);
        List<MovieRoomDto> movieRoomDtos = new ArrayList<>();

        for (MovieRoom entity : movieRoomService.getAllMovieRoomsByCinemaId(cinemaId)) {
            MovieRoomDto map = modelMapper.map(entity, MovieRoomDto.class);
            movieRoomDtos.add(map);
        }
        return movieRoomDtos;
    }

    @GetMapping("/{id}")
    public MovieRoomDto getMovieRoomById(@PathVariable Long id) throws NotFoundException {
        logger.info("MovieRoomController getMovieRoomById method called with id " + id);
        MovieRoom entity = movieRoomService.getMovieRoomById(id);
        return modelMapper.map(entity, MovieRoomDto.class);
    }

    @PostMapping
    public ResponseEntity<MovieRoom> saveMovieRoom(@RequestBody MovieRoomDto movieRoomDto) throws URISyntaxException {
        logger.info("MovieRoomController saveMovieRoom method called for movieRoom " + movieRoomDto.toString());
        MovieRoom movieRoom = movieRoomService.saveMovieRoom(modelMapper.map(movieRoomDto, MovieRoom.class));
        return ResponseEntity.created(new URI("/api/movie-rooms/" + movieRoom.getId())).body(movieRoom);
    }

    @PutMapping(value = "/{id}")
    public ResponseEntity<MovieRoom> updateMovieRoom(@PathVariable("id") Long id, @RequestBody MovieRoomDto movieRoomToUpdateDto) throws NotFoundException, BadRequestException {
        logger.info("MovieRoomController updateMovieRoom method called for movieRoom with id= " + id + " and movieRoom " + movieRoomToUpdateDto.toString());
        if (!id.equals(movieRoomToUpdateDto.getId())) {
            throw new BadRequestException("Different ids: " + id + " from PathVariable and " + movieRoomToUpdateDto.getId() + " from RequestBody");
        }
        MovieRoom movieRoom = movieRoomService.updateMovieRoom(modelMapper.map(movieRoomToUpdateDto,MovieRoom.class));
        return ResponseEntity.ok(movieRoom);
    }

    @DeleteMapping(value = "/{id}")
    public void deleteMovieRoom(@PathVariable Long id) {
        logger.info("MovieRoomController deleteMovieRoom method called with id " + id);
        movieRoomService.deleteMovieRoom(id);
    }
}
