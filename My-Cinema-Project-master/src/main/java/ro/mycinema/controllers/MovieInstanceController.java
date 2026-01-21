package ro.mycinema.controllers;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.mycinema.dtos.MovieInstanceDto;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.exceptions.BadRequestException;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.services.MovieInstanceService;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@RestController
@RequestMapping(value = "/api/movie-instances")
@CrossOrigin(origins = "http://localhost:5173")
public class MovieInstanceController {

    @Autowired
    MovieInstanceService movieInstanceService;

    @Autowired
    ModelMapper modelMapper;

    private static final Logger logger = Logger.getLogger(MovieInstanceController.class.getName());

    @GetMapping
    public List<MovieInstanceDto> getAllMovieInstances() {
        List<MovieInstanceDto> list = new ArrayList<>();

        for (MovieInstance entity : movieInstanceService.getAllMovieInstances()) {
            list.add(modelMapper.map(entity, MovieInstanceDto.class));
        }
        return list;
    }

    @GetMapping("/by-date")
    public List<MovieInstanceDto> getByDate(@RequestParam String date) {
        return movieInstanceService.getMovieInstanceByStartDate(date)
                .stream()
                .map(mi -> modelMapper.map(mi, MovieInstanceDto.class))
                .toList();
    }

    @GetMapping("/{id}")
    public MovieInstanceDto getMovieInstanceById(@PathVariable Long id) throws NotFoundException {
        MovieInstance entity = movieInstanceService.getMovieInstanceById(id);
        return modelMapper.map(entity, MovieInstanceDto.class);
    }

    @PostMapping
    public ResponseEntity<MovieInstance> saveMovieInstance(@RequestBody MovieInstanceDto movieInstanceDto)
            throws URISyntaxException {
        MovieInstance movieInstance =
                movieInstanceService.saveMovieInstance(modelMapper.map(movieInstanceDto, MovieInstance.class));
        return ResponseEntity.created(new URI("/api/movie-instances/" + movieInstance.getId()))
                .body(movieInstance);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MovieInstance> updateMovieInstance(
            @PathVariable Long id,
            @RequestBody MovieInstanceDto dto
    ) throws BadRequestException {

        if (!id.equals(dto.getId())) {
            throw new BadRequestException("ID mismatch");
        }

        MovieInstance movieInstance =
                movieInstanceService.updateMovieInstance(modelMapper.map(dto, MovieInstance.class));
        return ResponseEntity.ok(movieInstance);
    }

    @DeleteMapping("/{id}")
    public void deleteMovieInstance(@PathVariable Long id) {
        movieInstanceService.deleteMovieInstance(id);
    }
}
