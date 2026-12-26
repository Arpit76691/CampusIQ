package com.campusiq.evaluation.service;

import com.campusiq.evaluation.dto.RunCodeResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CodeExecutionEngineTest {

    private final CodeExecutionEngine engine = new CodeExecutionEngine();

    @Test
    void javaTwoSumPassesAllFiveHiddenCases() {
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
        assertEquals(5, res.getPassedCases());
        assertEquals(5, res.getTotalCases());
    }

    @Test
    void javaPartialTwoSumFailsHiddenZeroOrNegativeCases() {
        String hardcoded = """
                public class Solution {
                    public int[] twoSum(int[] nums, int target) {
                        if (target == 9) return new int[]{0, 1};
                        return new int[]{};
                    }
                }
                """;
        RunCodeResponse res = engine.evaluateAllCases(1L, "JAVA", hardcoded);
        assertEquals("WRONG_ANSWER", res.getStatus());
        assertEquals(1, res.getPassedCases());
        assertEquals(5, res.getTotalCases());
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
    void pythonZigzagPassesAllCases() {
        String pyZigzag = """
                from collections import deque
                class Solution:
                    def zigzagLevelOrder(self, root):
                        if not root:
                            return []
                        res = []
                        q = deque([root])
                        rev = False
                        while q:
                            lvl = []
                            for _ in range(len(q)):
                                node = q.popleft()
                                lvl.append(node.val)
                                if node.left: q.append(node.left)
                                if node.right: q.append(node.right)
                            res.append(lvl[::-1] if rev else lvl)
                            rev = not rev
                        return res
                """;
        RunCodeResponse res = engine.evaluateAllCases(2L, "PYTHON", pyZigzag);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(4, res.getPassedCases());
        assertEquals(4, res.getTotalCases());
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

    @Test
    void javaValidParenthesesPassesAllCases() {
        String javaCode = """
                import java.util.*;

                public class Solution {
                    public boolean isValid(String s) {
                        Deque<Character> stack = new ArrayDeque<>();
                        for (char c : s.toCharArray()) {
                            if (c == '(') stack.push(')');
                            else if (c == '{') stack.push('}');
                            else if (c == '[') stack.push(']');
                            else if (stack.isEmpty() || stack.pop() != c) return false;
                        }
                        return stack.isEmpty();
                    }
                }
                """;
        RunCodeResponse res = engine.evaluateAllCases(8L, "JAVA", javaCode);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(4, res.getPassedCases());
        assertEquals(4, res.getTotalCases());
    }

    @Test
    void pythonTokenBucketRateLimiterPassesAllCases() {
        String pyCode = """
                class Solution:
                    def maxAllowedRequests(self, capacity: int, refillPerSec: int, timestamps: list[int]) -> int:
                        tokens = capacity
                        last_t = timestamps[0] if timestamps else 0
                        allowed = 0
                        for t in timestamps:
                            tokens = min(capacity, tokens + (t - last_t) * refillPerSec)
                            last_t = t
                            if tokens >= 1:
                                tokens -= 1
                                allowed += 1
                        return allowed
                """;
        RunCodeResponse res = engine.evaluateAllCases(12L, "PYTHON", pyCode);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(3, res.getPassedCases());
        assertEquals(3, res.getTotalCases());
    }

    @Test
    void javascriptCidrSubnetPassesAllCases() {
        String jsCode = """
                function ipToInt(ip) {
                    return ip.split('.').reduce((acc, oct) => ((acc << 8) | Number(oct)) >>> 0, 0);
                }
                function isIpInCidr(ip, cidr) {
                    const [net, prefixStr] = cidr.split('/');
                    const prefix = Number(prefixStr);
                    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
                    return (ipToInt(ip) & mask) === (ipToInt(net) & mask);
                }
                """;
        RunCodeResponse res = engine.evaluateAllCases(16L, "JAVASCRIPT", jsCode);
        assertEquals("ACCEPTED", res.getStatus());
        assertEquals(3, res.getPassedCases());
        assertEquals(3, res.getTotalCases());
    }
}
