package com.campusiq.evaluation.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationResult {

    private Long submissionId;
    private Long userId;
    private Long contestId;
    private Long problemId;
    private Integer score;
    private String verdict;
    private Long runtimeMs;
    private Integer passedCases;
    private Integer totalCases;
    private String actualOutput;
    private String feedback;
    private LocalDateTime evaluatedAt;
}
