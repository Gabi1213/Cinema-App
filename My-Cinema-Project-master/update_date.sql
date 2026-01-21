-- sql
BEGIN;

WITH new_times AS (
    SELECT id,
           date_trunc('minute', now() + (random() * 6) * INTERVAL '1 day') AS new_start
    FROM movie_instance
)
UPDATE movie_instance mi
SET start_date = nt.new_start,
    end_date   = nt.new_start + INTERVAL '2 hours'
FROM new_times nt
WHERE mi.id = nt.id;

COMMIT;

UPDATE movie
SET title = 'Titanic',
    description = 'O poveste de dragoste dintre doi tineri din clase sociale diferite, pe vasul Titanic.',
    duration_minutes = 195
WHERE id = 4;

UPDATE movie
SET title = 'Gladiator',
    description = 'Un general roman trădat devine gladiator și luptă pentru onoare și răzbunare.',
    duration_minutes = 155
WHERE id = 3;

UPDATE movie
SET title = 'Interstellar',
    description = 'Astronauții pornesc într-o misiune spațială pentru a salva omenirea de la extincție.',
    duration_minutes = 169
WHERE id = 5;

UPDATE movie
SET title = 'Avatar 3',
    description = 'Jake și Neytiri se confruntă cu un nou trib Na’vi, într-un conflict despre colonizare și puterea distructivă a tehnologiei.',
    duration_minutes = 197
WHERE id = 2;

UPDATE movie
SET title = 'Jumanji: Welcome to the Jungle',
    description = 'Patru adolescenți sunt prinși într-un joc periculos.',
    duration_minutes = 119
WHERE id = 6;

UPDATE movie
SET title = 'Peaky Blinders: The Immortal Man',
    description = 'Tommy Shelby se confruntă cu noi amenințări într-o lume dominată de crimă și putere.',
    duration_minutes = 140
WHERE id = 1;

UPDATE movie
SET title = 'James Bond: Skyfall',
    description = 'Agentul 007 luptă cu un inamic din trecut care amenință MI6.',
    duration_minutes = 119
WHERE id = 9;

UPDATE movie
SET title = 'The Matrix',
    description = 'Un hacker descoperă că realitatea este o simulare.',
    duration_minutes = 136
WHERE id = 7;

UPDATE movie
SET title = 'The Dark Knight',
    description = 'Batman se confruntă cu Joker, un inamic haotic care amenință Gotham City.',
    duration_minutes = 152
WHERE id = 8;

UPDATE movie
SET title = 'Mission: Impossible – Fallout',
    description = 'Ethan Hunt trebuie să oprească o amenințare globală într-o cursă contracronometru.',
    duration_minutes = 176
WHERE id = 10;
