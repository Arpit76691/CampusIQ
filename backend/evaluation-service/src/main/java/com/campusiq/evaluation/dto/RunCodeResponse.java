package com.campusiq.evaluation.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RunCodeResponse {
    private String status;
    private String actualOutput;
    private String expectedOutput;
    private String stderr;
    private Long runtimeMs;
    private Integer passedCases;
    private Integer totalCases;
    private String feedback;
}
