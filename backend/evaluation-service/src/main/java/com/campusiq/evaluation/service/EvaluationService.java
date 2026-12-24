package com.campusiq.evaluation.service;

import com.campusiq.evaluation.dto.EvaluationResult;
import com.campusiq.evaluation.dto.RunCodeRequest;
import com.campusiq.evaluation.dto.RunCodeResponse;
import com.campusiq.evaluation.dto.SubmissionEvent;
import com.campusiq.evaluation.kafka.EvaluationResultProducer;
import com.campusiq.evaluation.model.EvaluationRecord;
import com.campusiq.evaluation.repository.EvaluationRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EvaluationService {

    private final EvaluationRecordRepository evaluationRecordRepository;
    private final EvaluationResultProducer evaluationResultProducer;
    private final CodeExecutionEngine codeExecutionEngine;

    public RunCodeResponse runInteractive(RunCodeRequest request) {
        return codeExecutionEngine.runSingle(
                request.getProblemId(),
                request.getLanguage(),
                request.getCode(),
                request.getCustomInput()
        );
    }

    public void evaluateSubmission(SubmissionEvent event) {
        log.info("Evaluating submission: {} (problemId={}, lang={})",
                event.getSubmissionId(), event.getProblemId(), event.getLanguage());

        RunCodeResponse exec = codeExecutionEngine.evaluateAllCases(
                event.getProblemId(),
                event.getLanguage(),
                event.getAnswer()
        );

        int maxPoints = ProblemTestCaseCatalog.getMaxPoints(event.getProblemId());
        int totalCases = exec.getTotalCases() != null && exec.getTotalCases() > 0 ? exec.getTotalCases() : 1;
        int passedCases = exec.getPassedCases() != null ? exec.getPassedCases() : 0;
        int score = "ACCEPTED".equals(exec.getStatus())
                ? maxPoints
                : (int) Math.round((passedCases * (double) maxPoints) / totalCases);

        String feedback = exec.getFeedback();
        if (exec.getStderr() != null && !exec.getStderr().isBlank() && !"ACCEPTED".equals(exec.getStatus())) {
            String errSnippet = exec.getStderr().length() > 300
                    ? exec.getStderr().substring(0, 300) + "..."
                    : exec.getStderr();
            feedback = feedback + " | " + errSnippet;
        }

        LocalDateTime now = LocalDateTime.now();

        EvaluationRecord record = EvaluationRecord.builder()
                .submissionId(event.getSubmissionId())
                .userId(event.getUserId())
                .contestId(event.getContestId())
                .problemId(event.getProblemId())
                .score(score)
                .verdict(exec.getStatus())
                .runtimeMs(exec.getRuntimeMs())
                .passedCases(passedCases)
                .totalCases(totalCases)
                .actualOutput(exec.getActualOutput())
                .feedback(feedback)
                .evaluatedAt(now)
                .build();

        evaluationRecordRepository.save(record);

        EvaluationResult result = EvaluationResult.builder()
                .submissionId(event.getSubmissionId())
                .userId(event.getUserId())
                .contestId(event.getContestId())
                .problemId(event.getProblemId())
                .score(score)
                .verdict(exec.getStatus())
                .runtimeMs(exec.getRuntimeMs())
                .passedCases(passedCases)
                .totalCases(totalCases)
                .actualOutput(exec.getActualOutput())
                .feedback(feedback)
                .evaluatedAt(now)
                .build();

        evaluationResultProducer.sendEvaluationResult(result);
        log.info("Evaluation complete for submission {}. Verdict: {}, Score: {}",
                event.getSubmissionId(), exec.getStatus(), score);
    }

    public List<EvaluationRecord> getBySubmissionId(Long submissionId) {
        return evaluationRecordRepository.findBySubmissionId(submissionId)
                .map(List::of)
                .orElse(List.of());
    }

    public List<EvaluationRecord> getByUserId(Long userId) {
        return evaluationRecordRepository.findByUserId(userId);
    }

    public List<EvaluationRecord> getByContestId(Long contestId) {
        return evaluationRecordRepository.findByContestId(contestId);
    }
}
