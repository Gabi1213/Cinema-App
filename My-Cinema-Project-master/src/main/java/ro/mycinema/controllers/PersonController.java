package ro.mycinema.controllers;

import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.exceptions.BadRequestException;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ro.mycinema.dtos.PersonDto;
import ro.mycinema.entities.Person;
import ro.mycinema.services.PersonService;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/persons")
public class PersonController {

    @Autowired
    PersonService personService;

    @Autowired
    private ModelMapper modelMapper;

    private static final Logger logger = Logger.getLogger(PersonController.class.getName());

    @GetMapping()
    public List<PersonDto> getAllPersons() {
        logger.info("PersonController getAllPersons method called");
        List<PersonDto> personDtos = new ArrayList<>();

        for (Person entity : personService.getAllPersons()) {
            PersonDto map = modelMapper.map(entity, PersonDto.class);
            personDtos.add(map);
        }
        return personDtos;
    }

    @GetMapping(value = "/{id}")
    public PersonDto getPerson(@PathVariable Long id) throws NotFoundException {
        logger.info("PersonController getPerson method called with id " + id);
        Person entity = personService.getPersonById(id);
        return modelMapper.map(entity, PersonDto.class);
    }

    @GetMapping(value = "byUserId/{id}")
    public PersonDto getPersonByUserId(@PathVariable Long id) throws NotFoundException {
        logger.info("PersonController getPersonByUserId method called with id " + id);
        Person entity = personService.getPersonByUserId(id);
        return modelMapper.map(entity, PersonDto.class);
    }

    @PostMapping
    public ResponseEntity<Person> savePerson(@RequestBody PersonDto personDto) throws URISyntaxException {
        logger.info("PersonController savePerson method called for person " + personDto.toString());
        Person person = personService.savePerson(modelMapper.map(personDto, Person.class));
        return ResponseEntity.created(new URI("/api/persons/" + person.getId())).body(person);
    }

    @PutMapping(value = "/{id}")
    public ResponseEntity<Person> updatePerson(@PathVariable("id") Long id, @RequestBody PersonDto personToUpdateDto) throws NotFoundException, BadRequestException {
        logger.info("PersonController updatePerson method called for person with id= " + id + " and person " + personToUpdateDto.toString());


        if (personToUpdateDto.getId() != null && !id.equals(personToUpdateDto.getId())) {
            throw new BadRequestException("Different ids: " + id + " from PathVariable and " + personToUpdateDto.getId() + " from RequestBody");
        }


        Person existing = personService.getPersonById(id);


        existing.setFullName(personToUpdateDto.getFullName());
        existing.setEmail(personToUpdateDto.getEmail());
        existing.setPhone(personToUpdateDto.getPhone());

        Person updated = personService.updatePerson(existing);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping(value = "/{id}")
    public void deletePerson(@PathVariable Long id) {
        logger.info("PersonController deletePerson method called with id " + id);
        personService.deletePersonById(id);
    }
}