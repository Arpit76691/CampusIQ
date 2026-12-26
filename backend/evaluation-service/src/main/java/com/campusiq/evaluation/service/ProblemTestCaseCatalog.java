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

    private static final Map<Long, Integer> PROBLEM_POINTS = Map.ofEntries(
            Map.entry(1L, 100),
            Map.entry(2L, 150),
            Map.entry(3L, 250),
            Map.entry(4L, 120),
            Map.entry(5L, 130),
            Map.entry(6L, 200),
            Map.entry(7L, 110),
            Map.entry(8L, 100),
            Map.entry(9L, 140),
            Map.entry(10L, 160),
            Map.entry(11L, 220),
            Map.entry(12L, 150),
            Map.entry(13L, 240),
            Map.entry(14L, 150),
            Map.entry(15L, 230),
            Map.entry(16L, 110),
            Map.entry(17L, 100),
            Map.entry(18L, 170)
    );

    private static final Map<Long, List<TestCaseSpec>> PROBLEM_CASES = Map.ofEntries(
            Map.entry(1L, List.of(
                    new TestCaseSpec("nums = [2, 7, 11, 15], target = 9", "[0, 1]"),
                    new TestCaseSpec("nums = [3, 2, 4], target = 6", "[1, 2]"),
                    new TestCaseSpec("nums = [3, 3], target = 6", "[0, 1]"),
                    new TestCaseSpec("nums = [-1, -2, -3, -4, -5], target = -8", "[2, 4]"),
                    new TestCaseSpec("nums = [0, 4, 3, 0], target = 0", "[0, 3]")
            )),
            Map.entry(2L, List.of(
                    new TestCaseSpec("root = [3, 9, 20, null, null, 15, 7]", "[[3], [20, 9], [15, 7]]"),
                    new TestCaseSpec("root = [1]", "[[1]]"),
                    new TestCaseSpec("root = [1, 2, 3, 4, null, null, 5]", "[[1], [3, 2], [4, 5]]"),
                    new TestCaseSpec("root = [1, 2, null, 3, null, 4]", "[[1], [2], [3], [4]]")
            )),
            Map.entry(3L, List.of(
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
            )),
            Map.entry(4L, List.of(
                    new TestCaseSpec("R = [A, B, C], FDs = [\"A -> B\", \"B -> C\"], CandidateKeys = [\"A\"]", "VIOLATION"),
                    new TestCaseSpec("R = [StudentID, CourseID, Grade], FDs = [\"StudentID, CourseID -> Grade\"], CandidateKeys = [\"StudentID, CourseID\"]", "BCNF"),
                    new TestCaseSpec("R = [EmpID, DeptID, DeptName], FDs = [\"EmpID -> DeptID\", \"DeptID -> DeptName\"], CandidateKeys = [\"EmpID\"]", "VIOLATION")
            )),
            Map.entry(5L, List.of(
                    new TestCaseSpec("destIp = \"192.168.1.45\", routes = [\"192.168.0.0/16 -> Gateway1\", \"192.168.1.0/24 -> Gateway2\"]", "Gateway2"),
                    new TestCaseSpec("destIp = \"10.0.5.12\", routes = [\"10.0.0.0/8 -> CoreGW\", \"172.16.0.0/12 -> EdgeGW\"]", "CoreGW"),
                    new TestCaseSpec("destIp = \"203.0.113.9\", routes = [\"0.0.0.0/0 -> DefaultGW\", \"203.0.113.0/24 -> DMZ\"]", "DMZ")
            )),
            Map.entry(6L, List.of(
                    new TestCaseSpec("pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], frames = 3, algorithm = \"LRU\"", "12"),
                    new TestCaseSpec("pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], frames = 3, algorithm = \"FIFO\"", "15"),
                    new TestCaseSpec("pages = [1, 2, 3, 1, 2, 3], frames = 3, algorithm = \"LRU\"", "3")
            )),
            Map.entry(7L, List.of(
                    new TestCaseSpec("calls = [0, 50, 150], delay = 100", "250")
            )),
            Map.entry(8L, List.of(
                    new TestCaseSpec("s = \"()[]{}\"", "true"),
                    new TestCaseSpec("s = \"(]\"", "false"),
                    new TestCaseSpec("s = \"([{}])\"", "true"),
                    new TestCaseSpec("s = \"((\"", "false")
            )),
            Map.entry(9L, List.of(
                    new TestCaseSpec("nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", "6"),
                    new TestCaseSpec("nums = [1]", "1"),
                    new TestCaseSpec("nums = [5, 4, -1, 7, 8]", "23"),
                    new TestCaseSpec("nums = [-5, -2, -9]", "-2")
            )),
            Map.entry(10L, List.of(
                    new TestCaseSpec("intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]", "[[1, 6], [8, 10], [15, 18]]"),
                    new TestCaseSpec("intervals = [[1, 4], [4, 5]]", "[[1, 5]]"),
                    new TestCaseSpec("intervals = [[1, 4], [0, 4]]", "[[0, 4]]")
            )),
            Map.entry(11L, List.of(
                    new TestCaseSpec("numCourses = 2, prerequisites = [[1, 0]]", "true"),
                    new TestCaseSpec("numCourses = 2, prerequisites = [[1, 0], [0, 1]]", "false"),
                    new TestCaseSpec("numCourses = 4, prerequisites = [[1, 0], [2, 1], [3, 2]]", "true"),
                    new TestCaseSpec("numCourses = 3, prerequisites = [[0, 1], [1, 2], [2, 0]]", "false")
            )),
            Map.entry(12L, List.of(
                    new TestCaseSpec("capacity = 3, refillPerSec = 1, timestamps = [0, 0, 0, 0, 2, 2, 2]", "5"),
                    new TestCaseSpec("capacity = 2, refillPerSec = 2, timestamps = [0, 1, 1, 1]", "3"),
                    new TestCaseSpec("capacity = 1, refillPerSec = 1, timestamps = [0, 1, 2, 3]", "4")
            )),
            Map.entry(13L, List.of(
                    new TestCaseSpec("nodeHashes = [10, 40, 80], keyHash = 45", "80"),
                    new TestCaseSpec("nodeHashes = [10, 40, 80], keyHash = 95", "10"),
                    new TestCaseSpec("nodeHashes = [50, 15, 30], keyHash = 30", "30")
            )),
            Map.entry(14L, List.of(
                    new TestCaseSpec("burstTimes = [6, 8, 7, 3]", "28"),
                    new TestCaseSpec("burstTimes = [5, 2, 1]", "4"),
                    new TestCaseSpec("burstTimes = [10]", "0")
            )),
            Map.entry(15L, List.of(
                    new TestCaseSpec("ops = [\"R1(A)\", \"W2(A)\", \"R2(B)\", \"W1(B)\"]", "false"),
                    new TestCaseSpec("ops = [\"R1(A)\", \"W1(A)\", \"R2(A)\", \"W2(A)\"]", "true"),
                    new TestCaseSpec("ops = [\"R1(X)\", \"R2(X)\", \"W3(X)\"]", "true")
            )),
            Map.entry(16L, List.of(
                    new TestCaseSpec("ip = \"192.168.1.42\", cidr = \"192.168.1.0/24\"", "true"),
                    new TestCaseSpec("ip = \"192.168.2.42\", cidr = \"192.168.1.0/24\"", "false"),
                    new TestCaseSpec("ip = \"10.255.0.1\", cidr = \"10.0.0.0/8\"", "true")
            )),
            Map.entry(17L, List.of(
                    new TestCaseSpec("url = \"https://campusiq.dev/contests?track=dsa&page=2#top\", key = \"page\"", "2"),
                    new TestCaseSpec("url = \"https://campusiq.dev/contests?track=dsa\", key = \"sort\"", "null"),
                    new TestCaseSpec("url = \"/api/run?lang=python&mode=strict\", key = \"lang\"", "python")
            )),
            Map.entry(18L, List.of(
                    new TestCaseSpec("nums = [10, 9, 2, 5, 3, 7, 101, 18]", "4"),
                    new TestCaseSpec("nums = [0, 1, 0, 3, 2, 3]", "4"),
                    new TestCaseSpec("nums = [7, 7, 7, 7]", "1")
            ))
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
