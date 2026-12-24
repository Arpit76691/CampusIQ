package com.campusiq.evaluation.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunCodeRequest {
    private Long contestId;
    private Long problemId;
    private String language;
    private String code;
    private String customInput;
}
