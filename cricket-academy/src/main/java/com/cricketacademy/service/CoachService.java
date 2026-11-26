
package com.cricketacademy.service;

import com.cricketacademy.entity.Coach;
import com.cricketacademy.repository.CoachRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CoachService {

    private final CoachRepository coachRepository;

    public CoachService(CoachRepository coachRepository) {
        this.coachRepository = coachRepository;
    }

    public Coach saveCoach(Coach coach) {
        return coachRepository.save(coach);
    }

    public List<Coach> getAllCoaches() {
        return coachRepository.findAll();
    }

    public Coach getCoachById(Long id) {
        return coachRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Coach not found"));
    }

    public void deleteCoach(Long id) {
        if (!coachRepository.existsById(id)) {
            throw new RuntimeException("Coach not found");
        }
        coachRepository.deleteById(id);
    }

    public Coach updateCoach(Long id, Coach updatedCoach) {
        Coach coach = getCoachById(id);

        coach.setFullName(updatedCoach.getFullName());
        coach.setAge(updatedCoach.getAge());
        coach.setGender(updatedCoach.getGender());
        coach.setSpecialization(updatedCoach.getSpecialization());
        coach.setPhone(updatedCoach.getPhone());
        coach.setExperience(updatedCoach.getExperience());
        coach.setJoiningDate(updatedCoach.getJoiningDate());

        return coachRepository.save(coach);
    }
}
