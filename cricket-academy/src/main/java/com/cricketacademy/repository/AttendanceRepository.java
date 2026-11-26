
package com.cricketacademy.repository;

import com.cricketacademy.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    Optional<Attendance> findByPlayer_IdAndAttendanceDate(
            Long playerId, LocalDate attendanceDate);
}
