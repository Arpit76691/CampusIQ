package com.campusiq.evaluation.service;

import com.campusiq.evaluation.dto.RunCodeResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CodeExecutionEngineTest {

    private final CodeExecutionEngine engine = new CodeExecutionEngine();

    @Test
    void javaTwoSumPassesAllCases() {
        String javaCode = """
                import java.util.*;

                public class Solution {
                    public int[] twoSum(int[] nums, int target) {
                        Map<Integer, Integer> map = new HashMap<>();
                        for (int i = 0; i < nums.length; i++) {
                            int comp = target - nums[i];
                            if (map.containsKey(comp)) {
                                return new int[]{map.get(comp), i};
                            }
                            map.put(nums[i], i);
                        }
                        return new int[]{};
                    }
                }
                """;
        RunCodeResponse res = engine.evaluateAllCases(1L, "JAVA", javaCode);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(3, res.getPassedCases());
        assertEquals(3, res.getTotalCases());
    }

    @Test
    void pythonCustomInputEvaluatesRealUserCode() {
        String pyCode = """
                class Solution:
                    def twoSum(self, nums: list[int], target: int) -> list[int]:
                        seen = {}
                        for i, x in enumerate(nums):
                            if target - x in seen:
                                return [seen[target - x], i]
                            seen[x] = i
                        return []
                """;
        RunCodeResponse res = engine.runSingle(1L, "PYTHON", pyCode, "nums = [10, 20, 30, 40]\ntarget = 50");
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals("[1, 2]", res.getActualOutput());
    }

    @Test
    void javascriptWrongAnswerReturnsExpectedMismatch() {
        String jsCode = """
                function twoSum(nums, target) {
                    return [];
                }
                """;
        RunCodeResponse res = engine.evaluateAllCases(1L, "JAVASCRIPT", jsCode);
        assertEquals("WRONG_ANSWER", res.getStatus());
        assertEquals(0, res.getPassedCases());
    }

    @Test
    void javaSyntaxErrorReturnsCompilationError() {
        String badJava = """
                public class Solution {
                    public int[] twoSum(int[] nums, int target) {
                        return broken syntax here;
                    }
                }
                """;
        RunCodeResponse res = engine.runSingle(1L, "JAVA", badJava, "");
        assertEquals("COMPILATION_ERROR", res.getStatus());
        assertFalse(res.getStderr().isBlank());
    }
}
