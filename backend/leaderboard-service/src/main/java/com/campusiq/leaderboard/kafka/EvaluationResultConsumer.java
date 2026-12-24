package com.campusiq.leaderboard.kafka;

import com.campusiq.leaderboard.dto.EvaluationResult;
import com.campusiq.leaderboard.dto.LeaderboardEntry;
import com.campusiq.leaderboard.dto.LeaderboardUpdate;
import com.campusiq.leaderboard.service.LeaderboardService;
import com.campusiq.leaderboard.websocket.LeaderboardWebSocketController;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class EvaluationResultConsumer {

    private final LeaderboardService leaderboardService;
    private final LeaderboardWebSocketController webSocketController;
    private final LeaderboardEventProducer leaderboardEventProducer;

    @KafkaListener(topics = "evaluation.completed", groupId = "leaderboard-service")
    public void consumeEvaluationResult(EvaluationResult result) {
        log.info("Received evaluation result: submissionId={}, userId={}, contestId={}, score={}",
                result.getSubmissionId(), result.getUserId(), result.getContestId(), result.getScore());

        Map<String, Object> liveEvent = new HashMap<>();
        liveEvent.put("type", "EVALUATION_COMPLETED");
        liveEvent.put("submissionId", result.getSubmissionId());
        liveEvent.put("userId", result.getUserId());
        liveEvent.put("contestId", result.getContestId());
        liveEvent.put("problemId", result.getProblemId());
        liveEvent.put("score", result.getScore() != null ? result.getScore() : 0.0);
        liveEvent.put("feedback", result.getFeedback() != null ? result.getFeedback() : "");
        liveEvent.put("timestamp", LocalDateTime.now().toString());
        webSocketController.broadcastPlatformEvent(liveEvent);

        if (result.getScore() == null || result.getScore() <= 0) {
            log.info("Skipping leaderboard increment for non-positive score ({}) on submission {}",
                    result.getScore(), result.getSubmissionId());
            return;
        }

        leaderboardService.updateScore(
                result.getContestId(),
                result.getUserId(),
                "user-" + result.getUserId(),
                result.getScore()
        );

        List<LeaderboardEntry> top10 = leaderboardService.getLeaderboard(result.getContestId(), 10);

        LeaderboardUpdate update = LeaderboardUpdate.builder()
                .contestId(result.getContestId())
                .entries(top10)
                .updatedAt(LocalDateTime.now())
                .build();

        webSocketController.broadcastLeaderboardUpdate(result.getContestId(), update);
        leaderboardEventProducer.sendLeaderboardUpdate(update);
    }

    @KafkaListener(topics = {"contest.started", "contest.ended"}, groupId = "leaderboard-service")
    public void consumeContestEvent(Map<String, Object> contestEvent) {
        if (contestEvent == null) return;
        Map<String, Object> liveEvent = new HashMap<>(contestEvent);
        liveEvent.putIfAbsent("type", "CONTEST_UPDATED");
        liveEvent.put("timestamp", LocalDateTime.now().toString());
        webSocketController.broadcastPlatformEvent(liveEvent);
    }
}
