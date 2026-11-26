
package com.cricketacademy.controller;

import com.cricketacademy.entity.Coach;
import com.cricketacademy.service.CoachService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coaches")
@CrossOrigin(origins = "*")
public class CoachController {

    private final CoachService coachService;

    public CoachController(CoachService coachService) {
        this.coachService = coachService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Coach saveCoach(@Valid @RequestBody Coach coach) {
        return coachService.saveCoach(coach);
    }

    @GetMapping
    public List<Coach> getAllCoaches() {
        return coachService.getAllCoaches();
    }

    @GetMapping("/{id}")
    public Coach getCoachById(@PathVariable Long id) {
        return coachService.getCoachById(id);
    }

    @PutMapping("/{id}")
    public Coach updateCoach(@PathVariable Long id,
                             @Valid @RequestBody Coach coach) {
        return coachService.updateCoach(id, coach);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCoach(@PathVariable Long id) {
        coachService.deleteCoach(id);
    }
}
