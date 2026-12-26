package com.campusiq.submission.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimilarityMatch {
    private Long problemId;
    private Long submissionAId;
    private Long submissionBId;
    private Long userAId;
    private Long userBId;
    private String language;
    private int similarityPercent;
    private boolean flagged;
}
