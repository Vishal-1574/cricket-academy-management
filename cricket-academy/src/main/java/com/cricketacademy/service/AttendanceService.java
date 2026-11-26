
package com.cricketacademy.service;

import com.cricketacademy.entity.Attendance;
import com.cricketacademy.entity.Player;
import com.cricketacademy.repository.AttendanceRepository;
import com.cricketacademy.repository.PlayerRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final PlayerRepository playerRepository;

    public AttendanceService(AttendanceRepository attendanceRepository,
                             PlayerRepository playerRepository) {
        this.attendanceRepository = attendanceRepository;
        this.playerRepository = playerRepository;
    }

    public List<Attendance> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }

    public Attendance markAttendance(Attendance attendance) {

        Long playerId = attendance.getPlayer().getId();

        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Player not found"));

        LocalDate date = attendance.getAttendanceDate();

        Attendance record = attendanceRepository
                .findByPlayer_IdAndAttendanceDate(playerId, date)
                .orElse(new Attendance());

        record.setPlayer(player);
        record.setAttendanceDate(date);
        record.setStatus(attendance.getStatus());

        return attendanceRepository.save(record);
    }
}
