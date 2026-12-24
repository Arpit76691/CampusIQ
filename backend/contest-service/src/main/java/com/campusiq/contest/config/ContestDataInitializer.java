package com.campusiq.contest.config;

import com.campusiq.contest.model.Contest;
import com.campusiq.contest.model.ContestStatus;
import com.campusiq.contest.model.Problem;
import com.campusiq.contest.repository.ContestRepository;
import com.campusiq.contest.repository.ProblemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class ContestDataInitializer implements CommandLineRunner {

    private final ContestRepository contestRepository;
    private final ProblemRepository problemRepository;

    @Override
    public void run(String... args) {
        Contest contest1 = contestRepository.findById(1L).orElse(null);
        LocalDateTime now = LocalDateTime.now();
        if (contest1 == null && contestRepository.count() == 0) {
            contest1 = contestRepository.save(Contest.builder()
                    .title("Java & Algorithms Championship")
                    .description("Solve core DSA challenges including Two Sum, Binary Tree Zigzag Traversal, and LRU Cache Design.")
                    .subject("DSA")
                    .difficulty("Medium")
                    .startTime(now.minusMinutes(30))
                    .endTime(now.plusHours(10))
                    .maxParticipants(350)
                    .status(ContestStatus.LIVE)
                    .createdBy(2L)
                    .build());
            log.info("Seeded default Contest #1: {}", contest1.getTitle());
        } else if (contest1 != null && (contest1.getEndTime() == null || contest1.getEndTime().isBefore(now.plusHours(6)))) {
            contest1.setStartTime(now.minusMinutes(30));
            contest1.setEndTime(now.plusHours(10));
            contest1.setStatus(ContestStatus.LIVE);
            contest1 = contestRepository.save(contest1);
            log.info("Refreshed live assessment window for Contest #1 until {}", contest1.getEndTime());
        }

        if (contest1 != null && problemRepository.countByContestId(contest1.getId()) <= 1) {
            if (problemRepository.countByContestId(contest1.getId()) == 0) {
                problemRepository.save(Problem.builder()
                        .contestId(contest1.getId())
                        .title("Two Sum Problem")
                        .description("Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.")
                        .points(100)
                        .type("CODING")
                        .correctAnswer("[0, 1]")
                        .build());
            }
            problemRepository.save(Problem.builder()
                    .contestId(contest1.getId())
                    .title("Binary Tree Zigzag Level Order Traversal")
                    .description("Given the root of a binary tree, return the zigzag level order traversal of its nodes' values (left-to-right, then right-to-left alternating by level).")
                    .points(150)
                    .type("CODING")
                    .correctAnswer("[[3], [20, 9], [15, 7]]")
                    .build());
            problemRepository.save(Problem.builder()
                    .contestId(contest1.getId())
                    .title("LRU Cache Design")
                    .description("Design a data structure that follows Least Recently Used (LRU) cache constraints supporting O(1) get(key) and put(key, value) operations.")
                    .points(250)
                    .type("CODING")
                    .correctAnswer("[null, null, null, 1, null, -1, null, -1, 3, 4]")
                    .build());
            log.info("Seeded 3 multi-problem challenges for Contest #{}", contest1.getId());
        }
    }
}
