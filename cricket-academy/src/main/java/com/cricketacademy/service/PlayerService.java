
package com.cricketacademy.service;

import com.cricketacademy.entity.Player;
import com.cricketacademy.repository.PlayerRepository;
import com.cricketacademy.repository.AttendanceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final AttendanceRepository attendanceRepository;

    public PlayerService(PlayerRepository playerRepository,
                         AttendanceRepository attendanceRepository) {
        this.playerRepository = playerRepository;
        this.attendanceRepository = attendanceRepository;
    }

    public Player savePlayer(Player player) {
        return playerRepository.save(player);
    }

    public List<Player> getAllPlayers() {
        return playerRepository.findAll();
    }

    public Player getPlayerById(Long id) {
        return playerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Player not found"));
    }

    public Player updatePlayer(Long id, Player updatedPlayer) {
        Player player = getPlayerById(id);

        player.setFullName(updatedPlayer.getFullName());
        player.setAge(updatedPlayer.getAge());
        player.setGender(updatedPlayer.getGender());
        player.setBattingStyle(updatedPlayer.getBattingStyle());
        player.setBowlingStyle(updatedPlayer.getBowlingStyle());
        player.setPlayingRole(updatedPlayer.getPlayingRole());
        player.setPhone(updatedPlayer.getPhone());
        player.setJoiningDate(updatedPlayer.getJoiningDate());

        return playerRepository.save(player);
    }

    @Transactional
    public void deletePlayer(Long id) {
        Player player = getPlayerById(id);

        attendanceRepository.deleteAll(
                attendanceRepository.findAll().stream()
                        .filter(a -> a.getPlayer().getId().equals(id))
                        .toList()
        );

        playerRepository.delete(player);
    }
}
