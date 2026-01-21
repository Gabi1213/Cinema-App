package ro.mycinema.services;

import ro.mycinema.entities.Person;
import ro.mycinema.exceptions.NotFoundException;

import java.util.List;

public interface PersonService {

    Person getPersonById(Long id) throws NotFoundException;

    Person getPersonByUserId(Long id) throws NotFoundException;

    List<Person> getAllPersons();

    Person savePerson(Person personToSave);

    Person updatePerson(Person updatedPerson);

    void deletePersonById(Long id);
}
