package com.campusiq.submission.service;

import com.campusiq.submission.dto.SimilarityMatch;
import com.campusiq.submission.model.Submission;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class CodeSimilarityServiceTest {

    private final CodeSimilarityService service = new CodeSimilarityService(null);

    @Test
    void detectsRenamedVariableCloneAcrossUsers() {
        Submission s1 = Submission.builder()
                .id(1L).userId(2L).contestId(1L).problemId(1L).language("PYTHON")
                .answer("def twoSum(nums, target):\n  seen = {}\n  for i, x in enumerate(nums):\n    if target - x in seen:\n      return [seen[target - x], i]\n    seen[x] = i\n")
                .build();
        Submission s2 = Submission.builder()
                .id(2L).userId(3L).contestId(1L).problemId(1L).language("PYTHON")
                .answer("def twoSum(arr, k):\n  # renamed variables\n  lookup = {}\n  for idx, val in enumerate(arr):\n    if k - val in lookup:\n      return [lookup[k - val], idx]\n    lookup[val] = idx\n")
                .build();

        List<SimilarityMatch> matches = service.compareSubmissions(List.of(s1, s2));
        assertEquals(1, matches.size());
        assertTrue(matches.get(0).getSimilarityPercent() >= 85);
        assertTrue(matches.get(0).isFlagged());
    }

    @Test
    void distinguishesDifferentAlgorithmicApproaches() {
        Submission s1 = Submission.builder()
                .id(1L).userId(2L).contestId(1L).problemId(1L).language("JAVA")
                .answer("public int[] twoSum(int[] nums, int target) { for (int i = 0; i < nums.length; i++) for (int j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] == target) return new int[]{i, j}; return new int[]{}; }")
                .build();
        Submission s2 = Submission.builder()
                .id(2L).userId(3L).contestId(1L).problemId(1L).language("PYTHON")
                .answer("def solve(): return sorted(set([1, 2, 3]))")
                .build();

        List<SimilarityMatch> matches = service.compareSubmissions(List.of(s1, s2));
        assertTrue(matches.isEmpty() || !matches.get(0).isFlagged());
    }
}
