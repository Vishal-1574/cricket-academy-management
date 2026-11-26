
package com.cricketacademy.controller;

import com.cricketacademy.entity.Player;
import com.cricketacademy.service.PlayerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/players")
@CrossOrigin(origins = "*")
public class PlayerController {

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    // Add a new player
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Player savePlayer(@Valid @RequestBody Player player) {
        return playerService.savePlayer(player);
    }

    // Get all players
    @GetMapping
    public List<Player> getAllPlayers() {
        return playerService.getAllPlayers();
    }

    // Get player by ID
    @GetMapping("/{id}")
    public Player getPlayerById(@PathVariable Long id) {
        return playerService.getPlayerById(id);
    }

    // Update player
    @PutMapping("/{id}")
    public Player updatePlayer(
            @PathVariable Long id,
            @Valid @RequestBody Player player) {

        return playerService.updatePlayer(id, player);
    }

    // Delete player
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlayer(@PathVariable Long id) {
        playerService.deletePlayer(id);
    }
}
