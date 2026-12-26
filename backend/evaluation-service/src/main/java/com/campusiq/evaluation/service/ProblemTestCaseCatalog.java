package com.campusiq.evaluation.service;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;
import java.util.Map;

public final class ProblemTestCaseCatalog {

    private ProblemTestCaseCatalog() {}

    @Data
    @AllArgsConstructor
    public static class TestCaseSpec {
        private final String input;
        private final String expectedOutput;
    }

    private static final Map<Long, Integer> PROBLEM_POINTS = Map.of(
            1L, 100,
            2L, 150,
            3L, 250,
            4L, 120,
            5L, 130,
            6L, 200,
            7L, 110
    );

    private static final Map<Long, List<TestCaseSpec>> PROBLEM_CASES = Map.of(
            1L, List.of(
                    new TestCaseSpec("nums = [2, 7, 11, 15], target = 9", "[0, 1]"),
                    new TestCaseSpec("nums = [3, 2, 4], target = 6", "[1, 2]"),
                    new TestCaseSpec("nums = [3, 3], target = 6", "[0, 1]"),
                    new TestCaseSpec("nums = [-1, -2, -3, -4, -5], target = -8", "[2, 4]"),
                    new TestCaseSpec("nums = [0, 4, 3, 0], target = 0", "[0, 3]")
            ),
            2L, List.of(
                    new TestCaseSpec("root = [3, 9, 20, null, null, 15, 7]", "[[3], [20, 9], [15, 7]]"),
                    new TestCaseSpec("root = [1]", "[[1]]"),
                    new TestCaseSpec("root = [1, 2, 3, 4, null, null, 5]", "[[1], [3, 2], [4, 5]]"),
                    new TestCaseSpec("root = [1, 2, null, 3, null, 4]", "[[1], [2], [3], [4]]")
            ),
            3L, List.of(
                    new TestCaseSpec(
                            "[\"LRUCache\", \"put\", \"put\", \"get\", \"put\", \"get\", \"put\", \"get\", \"get\", \"get\"]\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]",
                            "[null, null, null, 1, null, -1, null, -1, 3, 4]"
                    ),
                    new TestCaseSpec(
                            "[\"LRUCache\", \"put\", \"put\", \"get\", \"put\", \"get\"]\n[[1], [1, 10], [2, 20], [1], [2, 25], [2]]",
                            "[null, null, null, -1, null, 25]"
                    ),
                    new TestCaseSpec(
                            "[\"LRUCache\", \"put\", \"put\", \"put\", \"get\", \"put\", \"get\", \"get\"]\n[[2], [2, 1], [1, 1], [2, 3], [1], [4, 1], [2], [4]]",
                            "[null, null, null, null, 1, null, -1, 1]"
                    )
            ),
            4L, List.of(
                    new TestCaseSpec("R = [A, B, C], FDs = [\"A -> B\", \"B -> C\"], CandidateKeys = [\"A\"]", "VIOLATION"),
                    new TestCaseSpec("R = [StudentID, CourseID, Grade], FDs = [\"StudentID, CourseID -> Grade\"], CandidateKeys = [\"StudentID, CourseID\"]", "BCNF"),
                    new TestCaseSpec("R = [EmpID, DeptID, DeptName], FDs = [\"EmpID -> DeptID\", \"DeptID -> DeptName\"], CandidateKeys = [\"EmpID\"]", "VIOLATION")
            ),
            5L, List.of(
                    new TestCaseSpec("destIp = \"192.168.1.45\", routes = [\"192.168.0.0/16 -> Gateway1\", \"192.168.1.0/24 -> Gateway2\"]", "Gateway2"),
                    new TestCaseSpec("destIp = \"10.0.5.12\", routes = [\"10.0.0.0/8 -> CoreGW\", \"172.16.0.0/12 -> EdgeGW\"]", "CoreGW"),
                    new TestCaseSpec("destIp = \"203.0.113.9\", routes = [\"0.0.0.0/0 -> DefaultGW\", \"203.0.113.0/24 -> DMZ\"]", "DMZ")
            ),
            6L, List.of(
                    new TestCaseSpec("pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], frames = 3, algorithm = \"LRU\"", "12"),
                    new TestCaseSpec("pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], frames = 3, algorithm = \"FIFO\"", "15"),
                    new TestCaseSpec("pages = [1, 2, 3, 1, 2, 3], frames = 3, algorithm = \"LRU\"", "3")
            ),
            7L, List.of(
                    new TestCaseSpec("calls = [0, 50, 150], delay = 100", "250")
            )
    );

    public static List<TestCaseSpec> getTestCases(Long problemId) {
        if (problemId == null) {
            return PROBLEM_CASES.get(1L);
        }
        return PROBLEM_CASES.getOrDefault(problemId, List.of());
    }

    public static int getMaxPoints(Long problemId) {
        if (problemId == null) {
            return 100;
        }
        return PROBLEM_POINTS.getOrDefault(problemId, 100);
    }
}
