package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;


public class V2__Seed_Data extends BaseJavaMigration {

    @Override
    public void migrate(Context context) throws Exception {
        Connection connection = context.getConnection();
        Random random = new Random();


        List<Long> movieIds = new ArrayList<>();
        String insertMovieSql =
                "INSERT INTO movie (title, description, duration_minutes) VALUES (?, ?, ?)";

        try (PreparedStatement ps =
                     connection.prepareStatement(insertMovieSql, Statement.RETURN_GENERATED_KEYS)) {

            for (int i = 1; i <= 10; i++) {
                ps.setString(1, "Movie Title " + i);
                ps.setString(2, "Description for movie " + i);
                ps.setInt(3, 90 + random.nextInt(91)); // 90–180 minutes
                ps.addBatch();
            }

            ps.executeBatch();

            try (ResultSet rs = ps.getGeneratedKeys()) {
                while (rs.next()) {
                    movieIds.add(rs.getLong(1));
                }
            }
        }


        String insertCinemaSql =
                "INSERT INTO cinema (name, address) VALUES (?, ?)";
        String insertRoomSql =
                "INSERT INTO movie_room (name, capacity, cinema_id) VALUES (?, ?, ?)";
        String insertInstanceSql =
                "INSERT INTO movie_instance " +
                        "(start_date, end_date, available_seats, cinema_id, movie_room_id, movie_id) " +
                        "VALUES (?, ?, ?, ?, ?, ?)";

        try (PreparedStatement psCinema =
                     connection.prepareStatement(insertCinemaSql, Statement.RETURN_GENERATED_KEYS);
             PreparedStatement psRoom =
                     connection.prepareStatement(insertRoomSql, Statement.RETURN_GENERATED_KEYS);
             PreparedStatement psInstance =
                     connection.prepareStatement(insertInstanceSql)) {

            for (int cinemaIndex = 1; cinemaIndex <= 3; cinemaIndex++) {


                psCinema.setString(1, "Cinema Plex " + cinemaIndex);
                psCinema.setString(2, "Street " + cinemaIndex + ", City Center");
                psCinema.executeUpdate();

                Long cinemaId;
                try (ResultSet rs = psCinema.getGeneratedKeys()) {
                    rs.next();
                    cinemaId = rs.getLong(1);
                }

                for (int roomIndex = 1; roomIndex <= 5; roomIndex++) {

                    int capacity = 30 + random.nextInt(21); // 30–50 seats

                    psRoom.setString(1, "Hall " + roomIndex);
                    psRoom.setInt(2, capacity);
                    psRoom.setLong(3, cinemaId);
                    psRoom.executeUpdate();

                    Long roomId;
                    try (ResultSet rs = psRoom.getGeneratedKeys()) {
                        rs.next();
                        roomId = rs.getLong(1);
                    }

                    LocalDateTime startTime =
                            LocalDateTime.of(2026, 12, 1, 10, 0);

                    for (Long movieId : movieIds) {

                        LocalDateTime endTime = startTime.plusMinutes(120); // 2h slot

                        psInstance.setTimestamp(1, Timestamp.valueOf(startTime));
                        psInstance.setTimestamp(2, Timestamp.valueOf(endTime));
                        psInstance.setInt(3, capacity);
                        psInstance.setLong(4, cinemaId);
                        psInstance.setLong(5, roomId);
                        psInstance.setLong(6, movieId);

                        psInstance.addBatch();

                        startTime = endTime.plusMinutes(15);
                    }
                }
            }

            psInstance.executeBatch();
        }
    }
}
