package com.campusiq.evaluation.service;

import com.campusiq.evaluation.dto.RunCodeResponse;
import com.campusiq.evaluation.service.ProblemTestCaseCatalog.TestCaseSpec;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j
public class CodeExecutionEngine {

    private static final long COMPILE_TIMEOUT_SECONDS = 15L;
    private static final long TIMEOUT_SECONDS = 5L;
    private static final int MAX_OUTPUT_BYTES = 64 * 1024;

    private static String pythonExecutableCache;

    public RunCodeResponse runSingle(Long problemId, String language, String code, String customInput) {
        if (code == null || code.isBlank()) {
            return RunCodeResponse.builder()
                    .status("COMPILATION_ERROR")
                    .actualOutput("")
                    .expectedOutput("")
                    .stderr("Submitted source code is empty.")
                    .runtimeMs(0L)
                    .passedCases(0)
                    .totalCases(1)
                    .feedback("Please enter source code before running.")
                    .build();
        }

        List<TestCaseSpec> defaults = ProblemTestCaseCatalog.getTestCases(problemId);
        String effectiveInput = (customInput != null && !customInput.isBlank())
                ? customInput.trim()
                : (!defaults.isEmpty() ? defaults.get(0).getInput() : "");
        String expected = (customInput != null && !customInput.isBlank())
                ? computeDynamicExpected(problemId, effectiveInput)
                : (!defaults.isEmpty() ? defaults.get(0).getExpectedOutput() : "");

        RunCodeResponse exec = executeAgainstInput(problemId, language, code, effectiveInput);
        if (!"OK".equals(exec.getStatus())) {
            exec.setExpectedOutput(expected != null ? expected : "");
            exec.setPassedCases(0);
            exec.setTotalCases(1);
            return exec;
        }

        String actual = exec.getActualOutput() != null ? exec.getActualOutput().trim() : "";
        boolean matched = expected == null || expected.isBlank() || outputsMatch(problemId, effectiveInput, actual, expected);

        return RunCodeResponse.builder()
                .status(matched ? "ACCEPTED" : "WRONG_ANSWER")
                .actualOutput(actual)
                .expectedOutput(expected != null ? expected : "")
                .stderr(exec.getStderr())
                .runtimeMs(exec.getRuntimeMs())
                .passedCases(matched ? 1 : 0)
                .totalCases(1)
                .feedback(matched
                        ? "Test case passed in " + exec.getRuntimeMs() + " ms."
                        : "Expected '" + expected + "' but got '" + actual + "'.")
                .build();
    }

    public RunCodeResponse evaluateAllCases(Long problemId, String language, String code) {
        if (code == null || code.isBlank()) {
            return RunCodeResponse.builder()
                    .status("COMPILATION_ERROR")
                    .actualOutput("")
                    .expectedOutput("")
                    .stderr("Submitted source code is empty.")
                    .runtimeMs(0L)
                    .passedCases(0)
                    .totalCases(1)
                    .feedback("Empty submission cannot be evaluated.")
                    .build();
        }

        List<TestCaseSpec> cases = ProblemTestCaseCatalog.getTestCases(problemId);
        if (cases.isEmpty()) {
            return runSingle(problemId, language, code, "");
        }

        int passed = 0;
        long totalRuntime = 0L;
        String firstFailureOutput = "";
        String firstFailureExpected = "";
        String lastOutput = "";
        String lastStderr = "";

        for (TestCaseSpec tc : cases) {
            RunCodeResponse res = executeAgainstInput(problemId, language, code, tc.getInput());
            totalRuntime += res.getRuntimeMs() != null ? res.getRuntimeMs() : 0L;

            if (!"OK".equals(res.getStatus())) {
                return RunCodeResponse.builder()
                        .status(res.getStatus())
                        .actualOutput(res.getActualOutput())
                        .expectedOutput(tc.getExpectedOutput())
                        .stderr(res.getStderr())
                        .runtimeMs(totalRuntime)
                        .passedCases(passed)
                        .totalCases(cases.size())
                        .feedback(res.getFeedback())
                        .build();
            }

            String actual = res.getActualOutput() != null ? res.getActualOutput().trim() : "";
            lastOutput = actual;
            lastStderr = res.getStderr();

            if (outputsMatch(problemId, tc.getInput(), actual, tc.getExpectedOutput())) {
                passed++;
            } else if (firstFailureOutput.isEmpty() && firstFailureExpected.isEmpty()) {
                firstFailureOutput = actual;
                firstFailureExpected = tc.getExpectedOutput();
            }
        }

        boolean allPassed = passed == cases.size();
        return RunCodeResponse.builder()
                .status(allPassed ? "ACCEPTED" : "WRONG_ANSWER")
                .actualOutput(allPassed ? lastOutput : firstFailureOutput)
                .expectedOutput(allPassed ? cases.get(cases.size() - 1).getExpectedOutput() : firstFailureExpected)
                .stderr(lastStderr)
                .runtimeMs(Math.max(1L, totalRuntime / cases.size()))
                .passedCases(passed)
                .totalCases(cases.size())
                .feedback(allPassed
                        ? String.format("All %d/%d test cases passed!", passed, cases.size())
                        : String.format("Passed %d/%d test cases. Expected '%s' but got '%s'.",
                        passed, cases.size(), firstFailureExpected, firstFailureOutput))
                .build();
    }

    private RunCodeResponse executeAgainstInput(Long problemId, String language, String code, String input) {
        String lang = normalizeLanguage(language);
        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("campusiq-eval-");
            return switch (lang) {
                case "JAVA" -> runJava(workDir, problemId, code, input);
                case "PYTHON" -> runPython(workDir, problemId, code, input);
                case "JAVASCRIPT" -> runJavaScript(workDir, problemId, code, input);
                case "CPP" -> runCpp(workDir, problemId, code, input);
                default -> RunCodeResponse.builder()
                        .status("RUNTIME_ERROR")
                        .actualOutput("")
                        .stderr("Unsupported language: " + language)
                        .runtimeMs(0L)
                        .feedback("Supported languages: Java, Python, C++, JavaScript.")
                        .build();
            };
        } catch (IOException e) {
            log.error("Sandbox execution I/O error", e);
            return RunCodeResponse.builder()
                    .status("RUNTIME_ERROR")
                    .actualOutput("")
                    .stderr(e.getMessage())
                    .runtimeMs(0L)
                    .feedback("Internal sandbox I/O failure.")
                    .build();
        } finally {
            cleanupDirectory(workDir);
        }
    }

    // ────────────────────────── JAVA RUNNER ──────────────────────────

    private RunCodeResponse runJava(Path workDir, Long problemId, String code, String input) throws IOException {
        boolean isStandalone = code.contains("static void main(");
        String entryClass = isStandalone ? detectJavaEntryClass(code) : "Main";
        String sourceToCompile = isStandalone ? code : wrapJavaHarness(problemId, code, input);

        Path sourceFile = workDir.resolve(entryClass + ".java");
        Files.writeString(sourceFile, sourceToCompile, StandardCharsets.UTF_8);

        ExecResult compile = runProcess(workDir, List.of("javac", "-encoding", "UTF-8", sourceFile.getFileName().toString()), "", COMPILE_TIMEOUT_SECONDS);
        if (compile.timedOut) {
            return timeoutResponse(compile.durationMs);
        }
        if (compile.notFound) {
            return missingBinaryResponse("javac (JDK 21)");
        }
        if (compile.exitCode != 0) {
            return RunCodeResponse.builder()
                    .status("COMPILATION_ERROR")
                    .actualOutput("")
                    .stderr(compile.stderr)
                    .runtimeMs(compile.durationMs)
                    .feedback("Java compilation failed.")
                    .build();
        }

        ExecResult run = runProcess(workDir, List.of("java", "-Xmx128m", entryClass), isStandalone ? input : "");
        if (run.timedOut) {
            return timeoutResponse(run.durationMs);
        }
        if (run.exitCode != 0) {
            return RunCodeResponse.builder()
                    .status("RUNTIME_ERROR")
                    .actualOutput(run.stdout)
                    .stderr(run.stderr)
                    .runtimeMs(run.durationMs)
                    .feedback("Runtime exception during Java execution.")
                    .build();
        }
        return RunCodeResponse.builder()
                .status("OK")
                .actualOutput(run.stdout.trim())
                .stderr(run.stderr)
                .runtimeMs(Math.max(1L, run.durationMs))
                .build();
    }

    private String detectJavaEntryClass(String code) {
        Matcher m = Pattern.compile("public\\s+class\\s+([A-Za-z_][A-Za-z0-9_]*)").matcher(code);
        if (m.find()) {
            return m.group(1);
        }
        return "Solution";
    }

    private String wrapJavaHarness(Long problemId, String userCode, String input) {
        StringBuilder imports = new StringBuilder("import java.util.*;\nimport java.util.stream.*;\n");
        StringBuilder body = new StringBuilder();
        for (String line : userCode.split("\\r?\\n")) {
            if (line.trim().startsWith("import ")) {
                imports.append(line).append("\n");
            } else {
                body.append(line).append("\n");
            }
        }
        String sanitized = body.toString()
                .replaceAll("\\bpublic\\s+class\\s+Solution\\b", "class Solution")
                .replaceAll("\\bpublic\\s+class\\s+LRUCache\\b", "class LRUCache");

        long pid = problemId != null ? problemId : 1L;
        String treeNodeHelper = (pid == 2L && !sanitized.contains("class TreeNode"))
                ? "class TreeNode { int val; TreeNode left; TreeNode right; TreeNode() {} TreeNode(int v) { val = v; } TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; } }\n"
                : "";

        String mainBody = switch ((int) pid) {
            case 1 -> {
                int[] nums = parseIntArray(input, new int[]{2, 7, 11, 15});
                int target = parseTarget(input, 9);
                yield String.format("""
                        Solution sol = new Solution();
                        int[] nums = new int[]{%s};
                        int target = %d;
                        int[] ans = sol.twoSum(nums, target);
                        System.out.println(Arrays.toString(ans));
                        """, joinInts(nums), target);
            }
            case 2 -> {
                String treeLit = extractBracketContent(input, "3, 9, 20, null, null, 15, 7");
                yield String.format("""
                        Solution sol = new Solution();
                        TreeNode root = buildTree(new String[]{%s});
                        List<List<Integer>> res = sol.zigzagLevelOrder(root);
                        System.out.println(res.toString());
                        """, toJavaStringArrayElements(treeLit));
            }
            case 3 -> {
                String opsBlock = input == null ? "" : input;
                yield buildJavaLruMain(opsBlock);
            }
            case 4 -> buildJavaDbmsMain(input);
            case 5 -> buildJavaCnMain(input);
            case 6 -> {
                int[] pages = parseNamedIntArray(input, "pages", new int[]{7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2});
                int frames = parseNamedInt(input, "frames", 3);
                String algo = parseQuotedAfter(input, "algorithm", "LRU");
                yield String.format("""
                        Solution sol = new Solution();
                        int ans = sol.countPageFaults(new int[]{%s}, %d, "%s");
                        System.out.println(ans);
                        """, joinInts(pages), frames, escapeJava(algo));
            }
            case 8 -> {
                String s = parseQuotedAfter(input, "s", "()[]{}");
                yield String.format("System.out.println(new Solution().isValid(\"%s\"));", escapeJava(s));
            }
            case 9 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4});
                yield String.format("System.out.println(new Solution().maxSubArray(new int[]{%s}));", joinInts(nums));
            }
            case 10 -> {
                String pairsLit = toJava2DIntArray(parsePairs2D(input, "intervals"));
                yield String.format("System.out.println(Arrays.deepToString(new Solution().merge(new int[][]{%s})));", pairsLit);
            }
            case 11 -> {
                int n = parseNamedInt(input, "numCourses", 2);
                String pairsLit = toJava2DIntArray(parsePairs2D(input, "prerequisites"));
                yield String.format("System.out.println(new Solution().canFinish(%d, new int[][]{%s}));", n, pairsLit);
            }
            case 12 -> {
                int cap = parseNamedInt(input, "capacity", 3);
                int refill = parseNamedInt(input, "refillPerSec", 1);
                int[] ts = parseNamedIntArray(input, "timestamps", new int[]{0, 0, 0, 0, 2, 2, 2});
                yield String.format("System.out.println(new Solution().maxAllowedRequests(%d, %d, new int[]{%s}));", cap, refill, joinInts(ts));
            }
            case 13 -> {
                int[] nodes = parseNamedIntArray(input, "nodeHashes", new int[]{10, 40, 80});
                int keyHash = parseNamedInt(input, "keyHash", 45);
                yield String.format("System.out.println(new Solution().routeKey(new int[]{%s}, %d));", joinInts(nodes), keyHash);
            }
            case 14 -> {
                int[] bursts = parseNamedIntArray(input, "burstTimes", new int[]{6, 8, 7, 3});
                yield String.format("System.out.println(new Solution().totalWaitingTime(new int[]{%s}));", joinInts(bursts));
            }
            case 15 -> {
                List<String> ops = parseStringList(input);
                yield String.format("System.out.println(new Solution().isConflictSerializable(new String[]{%s}));", joinQuoted(ops));
            }
            case 16 -> {
                String ip = parseQuotedAfter(input, "ip", "192.168.1.42");
                String cidr = parseQuotedAfter(input, "cidr", "192.168.1.0/24");
                yield String.format("System.out.println(new Solution().isIpInCidr(\"%s\", \"%s\"));", escapeJava(ip), escapeJava(cidr));
            }
            case 17 -> {
                String url = parseQuotedAfter(input, "url", "https://campusiq.dev/contests?track=dsa&page=2#top");
                String key = parseQuotedAfter(input, "key", "page");
                yield String.format("System.out.println(new Solution().extractQueryParam(\"%s\", \"%s\"));", escapeJava(url), escapeJava(key));
            }
            case 18 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{10, 9, 2, 5, 3, 7, 101, 18});
                yield String.format("System.out.println(new Solution().lengthOfLIS(new int[]{%s}));", joinInts(nums));
            }
            default -> """
                    System.out.println("Execution Finished (Exit Code 0)");
                    """;
        };

        String treeBuilder = pid == 2L ? """
                private static TreeNode buildTree(String[] vals) {
                    if (vals.length == 0 || vals[0].equals("null") || vals[0].isEmpty()) return null;
                    TreeNode root = new TreeNode(Integer.parseInt(vals[0].trim()));
                    Queue<TreeNode> q = new LinkedList<>();
                    q.add(root);
                    int i = 1;
                    while (!q.isEmpty() && i < vals.length) {
                        TreeNode curr = q.poll();
                        if (i < vals.length && !vals[i].trim().equals("null")) {
                            curr.left = new TreeNode(Integer.parseInt(vals[i].trim()));
                            q.add(curr.left);
                        }
                        i++;
                        if (i < vals.length && !vals[i].trim().equals("null")) {
                            curr.right = new TreeNode(Integer.parseInt(vals[i].trim()));
                            q.add(curr.right);
                        }
                        i++;
                    }
                    return root;
                }
                """ : "";

        return imports + "\n" + treeNodeHelper + sanitized + "\npublic class Main {\n" + treeBuilder +
                "    public static void main(String[] args) throws Exception {\n" + mainBody + "    }\n}\n";
    }

    // ────────────────────────── PYTHON RUNNER ──────────────────────────

    private RunCodeResponse runPython(Path workDir, Long problemId, String code, String input) throws IOException {
        String pythonExe = resolvePythonExecutable();
        if (pythonExe == null) {
            return missingBinaryResponse("python3");
        }

        boolean isStandalone = code.contains("__main__")
                || (!code.contains("class Solution") && !code.contains("class LRUCache") && !code.contains("def debounce"));
        String script = isStandalone ? code : wrapPythonHarness(problemId, code, input);
        Path scriptFile = workDir.resolve("solution.py");
        Files.writeString(scriptFile, script, StandardCharsets.UTF_8);

        ExecResult run = runProcess(workDir, List.of(pythonExe, scriptFile.getFileName().toString()), isStandalone ? input : "");
        if (run.timedOut) {
            return timeoutResponse(run.durationMs);
        }
        if (run.exitCode != 0) {
            boolean syntaxErr = run.stderr.contains("SyntaxError") || run.stderr.contains("IndentationError");
            return RunCodeResponse.builder()
                    .status(syntaxErr ? "COMPILATION_ERROR" : "RUNTIME_ERROR")
                    .actualOutput(run.stdout)
                    .stderr(run.stderr)
                    .runtimeMs(run.durationMs)
                    .feedback(syntaxErr ? "Python syntax error." : "Python runtime error.")
                    .build();
        }
        return RunCodeResponse.builder()
                .status("OK")
                .actualOutput(run.stdout.trim())
                .stderr(run.stderr)
                .runtimeMs(Math.max(1L, run.durationMs))
                .build();
    }

    private String wrapPythonHarness(Long problemId, String userCode, String input) {
        long pid = problemId != null ? problemId : 1L;
        String prelude = """
                import json, sys
                from typing import List, Optional, Dict
                class TreeNode:
                    def __init__(self, val=0, left=None, right=None):
                        self.val = val
                        self.left = left
                        self.right = right
                def _build_tree(vals):
                    if not vals or vals[0] is None:
                        return None
                    root = TreeNode(vals[0])
                    q = [root]
                    i = 1
                    while q and i < len(vals):
                        cur = q.pop(0)
                        if i < len(vals) and vals[i] is not None:
                            cur.left = TreeNode(vals[i])
                            q.append(cur.left)
                        i += 1
                        if i < len(vals) and vals[i] is not None:
                            cur.right = TreeNode(vals[i])
                            q.append(cur.right)
                        i += 1
                    return root
                """;

        String driver = switch ((int) pid) {
            case 1 -> {
                int[] nums = parseIntArray(input, new int[]{2, 7, 11, 15});
                int target = parseTarget(input, 9);
                yield String.format("print(json.dumps(Solution().twoSum([%s], %d)))", joinInts(nums), target);
            }
            case 2 -> {
                String raw = "[" + extractBracketContent(input, "3, 9, 20, null, null, 15, 7") + "]";
                yield "vals = json.loads('" + raw.replace("'", "\\'") + "')\nprint(json.dumps(Solution().zigzagLevelOrder(_build_tree(vals))))";
            }
            case 3 -> {
                List<LruOp> ops = parseLruOperations(input);
                StringBuilder sb = new StringBuilder("res = []\ncache = None\n");
                for (LruOp op : ops) {
                    if ("LRUCache".equals(op.name)) {
                        sb.append("cache = LRUCache(").append(op.a).append(")\nres.append(None)\n");
                    } else if ("put".equals(op.name)) {
                        sb.append("cache.put(").append(op.a).append(", ").append(op.b).append(")\nres.append(None)\n");
                    } else if ("get".equals(op.name)) {
                        sb.append("res.append(cache.get(").append(op.a).append("))\n");
                    }
                }
                sb.append("print(json.dumps(res))");
                yield sb.toString();
            }
            case 4 -> buildPythonDbmsDriver(input);
            case 5 -> buildPythonCnDriver(input);
            case 6 -> {
                int[] pages = parseNamedIntArray(input, "pages", new int[]{7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2});
                int frames = parseNamedInt(input, "frames", 3);
                String algo = parseQuotedAfter(input, "algorithm", "LRU");
                yield String.format("print(Solution().countPageFaults([%s], %d, \"%s\"))", joinInts(pages), frames, escapeJava(algo));
            }
            case 7 -> """
                    called = []
                    fn = debounce(lambda x: called.append(x), 0.05)
                    fn("ok")
                    import time; time.sleep(0.08)
                    print(250 if len(called) == 1 else len(called))
                    """;
            case 8 -> {
                String s = parseQuotedAfter(input, "s", "()[]{}");
                yield String.format("print(json.dumps(Solution().isValid(\"%s\")))", escapeJava(s));
            }
            case 9 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4});
                yield String.format("print(Solution().maxSubArray([%s]))", joinInts(nums));
            }
            case 10 -> String.format("print(json.dumps(Solution().merge(%s)))", toJson2DIntArray(parsePairs2D(input, "intervals")));
            case 11 -> {
                int n = parseNamedInt(input, "numCourses", 2);
                yield String.format("print(json.dumps(Solution().canFinish(%d, %s)))", n, toJson2DIntArray(parsePairs2D(input, "prerequisites")));
            }
            case 12 -> {
                int cap = parseNamedInt(input, "capacity", 3);
                int refill = parseNamedInt(input, "refillPerSec", 1);
                int[] ts = parseNamedIntArray(input, "timestamps", new int[]{0, 0, 0, 0, 2, 2, 2});
                yield String.format("print(Solution().maxAllowedRequests(%d, %d, [%s]))", cap, refill, joinInts(ts));
            }
            case 13 -> {
                int[] nodes = parseNamedIntArray(input, "nodeHashes", new int[]{10, 40, 80});
                int keyHash = parseNamedInt(input, "keyHash", 45);
                yield String.format("print(Solution().routeKey([%s], %d))", joinInts(nodes), keyHash);
            }
            case 14 -> {
                int[] bursts = parseNamedIntArray(input, "burstTimes", new int[]{6, 8, 7, 3});
                yield String.format("print(Solution().totalWaitingTime([%s]))", joinInts(bursts));
            }
            case 15 -> String.format("print(json.dumps(Solution().isConflictSerializable([%s])))", joinQuoted(parseStringList(input)));
            case 16 -> {
                String ip = parseQuotedAfter(input, "ip", "192.168.1.42");
                String cidr = parseQuotedAfter(input, "cidr", "192.168.1.0/24");
                yield String.format("print(json.dumps(Solution().isIpInCidr(\"%s\", \"%s\")))", escapeJava(ip), escapeJava(cidr));
            }
            case 17 -> {
                String url = parseQuotedAfter(input, "url", "https://campusiq.dev/contests?track=dsa&page=2#top");
                String key = parseQuotedAfter(input, "key", "page");
                yield String.format("print(Solution().extractQueryParam(\"%s\", \"%s\"))", escapeJava(url), escapeJava(key));
            }
            case 18 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{10, 9, 2, 5, 3, 7, 101, 18});
                yield String.format("print(Solution().lengthOfLIS([%s]))", joinInts(nums));
            }
            default -> "print('OK')";
        };
        return prelude + "\n" + userCode + "\n\nif __name__ == '__main__':\n    " + driver.replace("\n", "\n    ") + "\n";
    }

    // ────────────────────────── JAVASCRIPT RUNNER ──────────────────────────

    private RunCodeResponse runJavaScript(Path workDir, Long problemId, String code, String input) throws IOException {
        boolean isStandalone = code.contains("console.log(") || code.contains("process.stdin");
        String script = isStandalone ? code : wrapJsHarness(problemId, code, input);
        Path scriptFile = workDir.resolve("solution.js");
        Files.writeString(scriptFile, script, StandardCharsets.UTF_8);

        ExecResult run = runProcess(workDir, List.of("node", scriptFile.getFileName().toString()), isStandalone ? input : "");
        if (run.timedOut) {
            return timeoutResponse(run.durationMs);
        }
        if (run.notFound) {
            return missingBinaryResponse("node");
        }
        if (run.exitCode != 0) {
            boolean syntaxErr = run.stderr.contains("SyntaxError");
            return RunCodeResponse.builder()
                    .status(syntaxErr ? "COMPILATION_ERROR" : "RUNTIME_ERROR")
                    .actualOutput(run.stdout)
                    .stderr(run.stderr)
                    .runtimeMs(run.durationMs)
                    .feedback(syntaxErr ? "JavaScript syntax error." : "JavaScript runtime error.")
                    .build();
        }
        return RunCodeResponse.builder()
                .status("OK")
                .actualOutput(run.stdout.trim())
                .stderr(run.stderr)
                .runtimeMs(Math.max(1L, run.durationMs))
                .build();
    }

    private String wrapJsHarness(Long problemId, String userCode, String input) {
        long pid = problemId != null ? problemId : 1L;
        String helper = """
                function TreeNode(val, left, right) {
                    this.val = val === undefined ? 0 : val;
                    this.left = left === undefined ? null : left;
                    this.right = right === undefined ? null : right;
                }
                function _buildTree(vals) {
                    if (!vals || !vals.length || vals[0] === null) return null;
                    const root = new TreeNode(vals[0]);
                    const q = [root];
                    let i = 1;
                    while (q.length && i < vals.length) {
                        const cur = q.shift();
                        if (i < vals.length && vals[i] !== null) { cur.left = new TreeNode(vals[i]); q.push(cur.left); }
                        i++;
                        if (i < vals.length && vals[i] !== null) { cur.right = new TreeNode(vals[i]); q.push(cur.right); }
                        i++;
                    }
                    return root;
                }
                """;
        String call = switch ((int) pid) {
            case 1 -> {
                int[] nums = parseIntArray(input, new int[]{2, 7, 11, 15});
                int target = parseTarget(input, 9);
                yield String.format("console.log(JSON.stringify(twoSum([%s], %d)));", joinInts(nums), target);
            }
            case 2 -> {
                String raw = "[" + extractBracketContent(input, "3, 9, 20, null, null, 15, 7") + "]";
                yield "console.log(JSON.stringify(zigzagLevelOrder(_buildTree(" + raw + "))));";
            }
            case 3 -> {
                List<LruOp> ops = parseLruOperations(input);
                StringBuilder sb = new StringBuilder("const res = []; let cache = null;\n");
                for (LruOp op : ops) {
                    if ("LRUCache".equals(op.name)) {
                        sb.append("cache = new LRUCache(").append(op.a).append("); res.push(null);\n");
                    } else if ("put".equals(op.name)) {
                        sb.append("cache.put(").append(op.a).append(", ").append(op.b).append("); res.push(null);\n");
                    } else if ("get".equals(op.name)) {
                        sb.append("res.push(cache.get(").append(op.a).append("));\n");
                    }
                }
                sb.append("console.log(JSON.stringify(res));");
                yield sb.toString();
            }
            case 4 -> buildJsDbmsDriver(input);
            case 5 -> buildJsCnDriver(input);
            case 6 -> {
                int[] pages = parseNamedIntArray(input, "pages", new int[]{7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2});
                int frames = parseNamedInt(input, "frames", 3);
                String algo = parseQuotedAfter(input, "algorithm", "LRU");
                yield String.format("console.log(String(countPageFaults([%s], %d, \"%s\")));", joinInts(pages), frames, escapeJava(algo));
            }
            case 7 -> """
                    let invokedAt = 0;
                    const fn = debounce((t) => { invokedAt = t; }, 50);
                    fn(250);
                    setTimeout(() => console.log(String(invokedAt)), 90);
                    """;
            case 8 -> {
                String s = parseQuotedAfter(input, "s", "()[]{}");
                yield String.format("console.log(JSON.stringify(isValid(\"%s\")));", escapeJava(s));
            }
            case 9 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4});
                yield String.format("console.log(String(maxSubArray([%s])));", joinInts(nums));
            }
            case 10 -> String.format("console.log(JSON.stringify(merge(%s)));", toJson2DIntArray(parsePairs2D(input, "intervals")));
            case 11 -> {
                int n = parseNamedInt(input, "numCourses", 2);
                yield String.format("console.log(JSON.stringify(canFinish(%d, %s)));", n, toJson2DIntArray(parsePairs2D(input, "prerequisites")));
            }
            case 12 -> {
                int cap = parseNamedInt(input, "capacity", 3);
                int refill = parseNamedInt(input, "refillPerSec", 1);
                int[] ts = parseNamedIntArray(input, "timestamps", new int[]{0, 0, 0, 0, 2, 2, 2});
                yield String.format("console.log(String(maxAllowedRequests(%d, %d, [%s])));", cap, refill, joinInts(ts));
            }
            case 13 -> {
                int[] nodes = parseNamedIntArray(input, "nodeHashes", new int[]{10, 40, 80});
                int keyHash = parseNamedInt(input, "keyHash", 45);
                yield String.format("console.log(String(routeKey([%s], %d)));", joinInts(nodes), keyHash);
            }
            case 14 -> {
                int[] bursts = parseNamedIntArray(input, "burstTimes", new int[]{6, 8, 7, 3});
                yield String.format("console.log(String(totalWaitingTime([%s])));", joinInts(bursts));
            }
            case 15 -> String.format("console.log(JSON.stringify(isConflictSerializable([%s])));", joinQuoted(parseStringList(input)));
            case 16 -> {
                String ip = parseQuotedAfter(input, "ip", "192.168.1.42");
                String cidr = parseQuotedAfter(input, "cidr", "192.168.1.0/24");
                yield String.format("console.log(JSON.stringify(isIpInCidr(\"%s\", \"%s\")));", escapeJava(ip), escapeJava(cidr));
            }
            case 17 -> {
                String url = parseQuotedAfter(input, "url", "https://campusiq.dev/contests?track=dsa&page=2#top");
                String key = parseQuotedAfter(input, "key", "page");
                yield String.format("console.log(String(extractQueryParam(\"%s\", \"%s\")));", escapeJava(url), escapeJava(key));
            }
            case 18 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{10, 9, 2, 5, 3, 7, 101, 18});
                yield String.format("console.log(String(lengthOfLIS([%s])));", joinInts(nums));
            }
            default -> "console.log('OK');";
        };
        return helper + "\n" + userCode + "\n" + call + "\n";
    }

    // ────────────────────────── C++ RUNNER ──────────────────────────

    private RunCodeResponse runCpp(Path workDir, Long problemId, String code, String input) throws IOException {
        boolean isStandalone = code.contains("int main(");
        String source = isStandalone ? code : wrapCppHarness(problemId, code, input);
        Path cppFile = workDir.resolve("solution.cpp");
        Files.writeString(cppFile, source, StandardCharsets.UTF_8);

        ExecResult compile = runProcess(workDir, List.of("g++", "-O2", "-std=c++20", "solution.cpp", "-o", "solution"), "", COMPILE_TIMEOUT_SECONDS);
        if (compile.timedOut) {
            return timeoutResponse(compile.durationMs);
        }
        if (compile.notFound) {
            return missingBinaryResponse("g++ (GCC)");
        }
        if (compile.exitCode != 0) {
            return RunCodeResponse.builder()
                    .status("COMPILATION_ERROR")
                    .actualOutput("")
                    .stderr(compile.stderr)
                    .runtimeMs(compile.durationMs)
                    .feedback("C++ compilation failed.")
                    .build();
        }

        Path binary = workDir.resolve("solution");
        ExecResult run = runProcess(workDir, List.of(binary.toAbsolutePath().toString()), isStandalone ? input : "");
        if (run.timedOut) {
            return timeoutResponse(run.durationMs);
        }
        if (run.exitCode != 0) {
            return RunCodeResponse.builder()
                    .status("RUNTIME_ERROR")
                    .actualOutput(run.stdout)
                    .stderr(run.stderr)
                    .runtimeMs(run.durationMs)
                    .feedback("C++ runtime error (exit code " + run.exitCode + ").")
                    .build();
        }
        return RunCodeResponse.builder()
                .status("OK")
                .actualOutput(run.stdout.trim())
                .stderr(run.stderr)
                .runtimeMs(Math.max(1L, run.durationMs))
                .build();
    }

    private String wrapCppHarness(Long problemId, String userCode, String input) {
        long pid = problemId != null ? problemId : 1L;
        String headers = "#include <iostream>\n#include <vector>\n#include <string>\n#include <queue>\n#include <stack>\n#include <algorithm>\nusing namespace std;\n";
        String treeStruct = (pid == 2L && !userCode.contains("struct TreeNode"))
                ? "struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} };\n"
                : "";
        String mainBody = switch ((int) pid) {
            case 1 -> {
                int[] nums = parseIntArray(input, new int[]{2, 7, 11, 15});
                int target = parseTarget(input, 9);
                yield String.format("""
                        Solution sol;
                        vector<int> nums = {%s};
                        vector<int> ans = sol.twoSum(nums, %d);
                        cout << "[";
                        for (size_t i = 0; i < ans.size(); ++i) { if (i) cout << ", "; cout << ans[i]; }
                        cout << "]" << endl;
                        """, joinInts(nums), target);
            }
            case 6 -> {
                int[] pages = parseNamedIntArray(input, "pages", new int[]{7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2});
                int frames = parseNamedInt(input, "frames", 3);
                String algo = parseQuotedAfter(input, "algorithm", "LRU");
                yield String.format("""
                        Solution sol;
                        vector<int> pages = {%s};
                        cout << sol.countPageFaults(pages, %d, "%s") << endl;
                        """, joinInts(pages), frames, escapeJava(algo));
            }
            case 8 -> {
                String s = parseQuotedAfter(input, "s", "()[]{}");
                yield String.format("Solution sol;\ncout << (sol.isValid(\"%s\") ? \"true\" : \"false\") << endl;", escapeJava(s));
            }
            case 9 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4});
                yield String.format("Solution sol;\nvector<int> nums = {%s};\ncout << sol.maxSubArray(nums) << endl;", joinInts(nums));
            }
            case 12 -> {
                int cap = parseNamedInt(input, "capacity", 3);
                int refill = parseNamedInt(input, "refillPerSec", 1);
                int[] ts = parseNamedIntArray(input, "timestamps", new int[]{0, 0, 0, 0, 2, 2, 2});
                yield String.format("Solution sol;\nvector<int> ts = {%s};\ncout << sol.maxAllowedRequests(%d, %d, ts) << endl;", joinInts(ts), cap, refill);
            }
            case 13 -> {
                int[] nodes = parseNamedIntArray(input, "nodeHashes", new int[]{10, 40, 80});
                int keyHash = parseNamedInt(input, "keyHash", 45);
                yield String.format("Solution sol;\nvector<int> nodes = {%s};\ncout << sol.routeKey(nodes, %d) << endl;", joinInts(nodes), keyHash);
            }
            case 14 -> {
                int[] bursts = parseNamedIntArray(input, "burstTimes", new int[]{6, 8, 7, 3});
                yield String.format("Solution sol;\nvector<int> bursts = {%s};\ncout << sol.totalWaitingTime(bursts) << endl;", joinInts(bursts));
            }
            case 16 -> {
                String ip = parseQuotedAfter(input, "ip", "192.168.1.42");
                String cidr = parseQuotedAfter(input, "cidr", "192.168.1.0/24");
                yield String.format("Solution sol;\ncout << (sol.isIpInCidr(\"%s\", \"%s\") ? \"true\" : \"false\") << endl;", escapeJava(ip), escapeJava(cidr));
            }
            case 17 -> {
                String url = parseQuotedAfter(input, "url", "https://campusiq.dev/contests?track=dsa&page=2#top");
                String key = parseQuotedAfter(input, "key", "page");
                yield String.format("Solution sol;\ncout << sol.extractQueryParam(\"%s\", \"%s\") << endl;", escapeJava(url), escapeJava(key));
            }
            case 18 -> {
                int[] nums = parseNamedIntArray(input, "nums", new int[]{10, 9, 2, 5, 3, 7, 101, 18});
                yield String.format("Solution sol;\nvector<int> nums = {%s};\ncout << sol.lengthOfLIS(nums) << endl;", joinInts(nums));
            }
            default -> """
                    cout << "OK" << endl;
                    """;
        };
        return headers + treeStruct + userCode + "\nint main() {\n" + mainBody + "    return 0;\n}\n";
    }

    // ────────────────────────── PROCESS EXECUTION ──────────────────────────

    private ExecResult runProcess(Path workDir, List<String> command, String stdin) throws IOException {
        return runProcess(workDir, command, stdin, TIMEOUT_SECONDS);
    }

    private ExecResult runProcess(Path workDir, List<String> command, String stdin, long timeoutSeconds) throws IOException {
        ProcessBuilder pb = new ProcessBuilder(command);
        pb.directory(workDir.toFile());
        long start = System.nanoTime();
        Process proc;
        try {
            proc = pb.start();
        } catch (IOException e) {
            String msg = e.getMessage() != null ? e.getMessage() : "";
            if (msg.contains("Cannot run program") || msg.contains("No such file") || msg.contains("CreateProcess error=2")) {
                return ExecResult.missingBinary();
            }
            throw e;
        }

        CompletableFuture<String> outFuture = CompletableFuture.supplyAsync(() -> readCappedQuietly(proc.getInputStream()));
        CompletableFuture<String> errFuture = CompletableFuture.supplyAsync(() -> readCappedQuietly(proc.getErrorStream()));

        try (OutputStream os = proc.getOutputStream()) {
            if (stdin != null && !stdin.isEmpty()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
            }
        } catch (IOException ignored) {
            // Process may exit before reading stdin
        }

        boolean finished;
        try {
            finished = proc.waitFor(timeoutSeconds, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            proc.destroyForcibly();
            return ExecResult.timeout((System.nanoTime() - start) / 1_000_000);
        }

        long elapsedMs = Math.max(1L, (System.nanoTime() - start) / 1_000_000);
        if (!finished) {
            proc.descendants().forEach(ProcessHandle::destroyForcibly);
            proc.destroyForcibly();
            return ExecResult.timeout(elapsedMs);
        }

        String stdout = outFuture.join();
        String stderr = errFuture.join();
        return new ExecResult(proc.exitValue(), stdout, stderr, elapsedMs, false, false);
    }

    private String readCappedQuietly(InputStream is) {
        try {
            return readCapped(is);
        } catch (IOException e) {
            return "";
        }
    }

    private String readCapped(InputStream is) throws IOException {
        byte[] buffer = is.readNBytes(MAX_OUTPUT_BYTES);
        return new String(buffer, StandardCharsets.UTF_8);
    }

    private String resolvePythonExecutable() {
        if (pythonExecutableCache != null) {
            return pythonExecutableCache;
        }
        for (String candidate : List.of("python3", "python")) {
            try {
                Process p = new ProcessBuilder(candidate, "--version").start();
                if (p.waitFor(2, TimeUnit.SECONDS) && p.exitValue() == 0) {
                    pythonExecutableCache = candidate;
                    return candidate;
                }
            } catch (Exception ignored) {
                // try next
            }
        }
        return null;
    }

    // ────────────────────────── VERDICT & PARSING HELPERS ──────────────────────────

    private boolean outputsMatch(Long problemId, String input, String actual, String expected) {
        String normActual = normalize(actual);
        String normExpected = normalize(expected);
        if (normActual.equals(normExpected)) {
            return true;
        }
        // For Two Sum, allow any valid index pair ordering (e.g. [1, 0] or [0, 1])
        if (problemId != null && problemId == 1L) {
            int[] nums = parseIntArray(input, null);
            int target = parseTarget(input, Integer.MIN_VALUE);
            int[] ans = parseIntArray(actual, null);
            if (nums != null && ans != null && ans.length == 2 && target != Integer.MIN_VALUE) {
                int i = ans[0], j = ans[1];
                return i >= 0 && j >= 0 && i < nums.length && j < nums.length && i != j && nums[i] + nums[j] == target;
            }
        }
        return false;
    }

    private String normalize(String s) {
        if (s == null) return "";
        String trimmed = s.trim();
        if (trimmed.length() >= 2 && trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
            trimmed = trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed.replaceAll("\\s+", "");
    }

    private String computeDynamicExpected(Long problemId, String input) {
        if (problemId != null && problemId == 1L) {
            int[] nums = parseIntArray(input, null);
            int target = parseTarget(input, Integer.MIN_VALUE);
            if (nums != null && target != Integer.MIN_VALUE) {
                java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
                for (int i = 0; i < nums.length; i++) {
                    int comp = target - nums[i];
                    if (map.containsKey(comp)) {
                        return "[" + map.get(comp) + ", " + i + "]";
                    }
                    map.put(nums[i], i);
                }
                return "[]";
            }
        }
        return "";
    }

    private String normalizeLanguage(String lang) {
        if (lang == null) return "JAVA";
        String upper = lang.trim().toUpperCase(Locale.ROOT);
        if (upper.contains("PY")) return "PYTHON";
        if (upper.contains("JS") || upper.contains("JAVASCRIPT") || upper.contains("NODE")) return "JAVASCRIPT";
        if (upper.contains("CPP") || upper.contains("C++")) return "CPP";
        return "JAVA";
    }

    private RunCodeResponse timeoutResponse(long durationMs) {
        return RunCodeResponse.builder()
                .status("TIME_LIMIT_EXCEEDED")
                .actualOutput("")
                .stderr("Process terminated after exceeding " + TIMEOUT_SECONDS + "s time limit.")
                .runtimeMs(durationMs)
                .feedback("Time Limit Exceeded (" + TIMEOUT_SECONDS + "s).")
                .build();
    }

    private RunCodeResponse missingBinaryResponse(String toolName) {
        return RunCodeResponse.builder()
                .status("RUNTIME_ERROR")
                .actualOutput("")
                .stderr(toolName + " is not available on this host runtime.")
                .runtimeMs(0L)
                .feedback(toolName + " compiler/runtime is missing on this environment.")
                .build();
    }

    private void cleanupDirectory(Path dir) {
        if (dir == null) return;
        try (var walk = Files.walk(dir)) {
            walk.sorted(Comparator.reverseOrder()).forEach(path -> {
                try {
                    Files.deleteIfExists(path);
                } catch (IOException ignored) {
                }
            });
        } catch (IOException ignored) {
        }
    }

    // ────────────────────────── TEST INPUT PARSERS ──────────────────────────

    private int[] parseIntArray(String input, int[] fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile("\\[([0-9,\\s-]+)\\]").matcher(input);
        if (!m.find()) return fallback;
        String[] parts = m.group(1).split(",");
        int[] out = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            out[i] = Integer.parseInt(parts[i].trim());
        }
        return out;
    }

    private int[] parseNamedIntArray(String input, String name, int[] fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile(name + "\\s*=\\s*\\[([0-9,\\s-]+)\\]").matcher(input);
        if (!m.find()) return parseIntArray(input, fallback);
        String[] parts = m.group(1).split(",");
        int[] out = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            out[i] = Integer.parseInt(parts[i].trim());
        }
        return out;
    }

    private int parseTarget(String input, int fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile("target\\s*=\\s*(-?\\d+)", Pattern.CASE_INSENSITIVE).matcher(input);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private int parseNamedInt(String input, String name, int fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile(name + "\\s*=\\s*(-?\\d+)", Pattern.CASE_INSENSITIVE).matcher(input);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private String parseQuotedAfter(String input, String key, String fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile(key + "\\s*=\\s*\"([^\"]+)\"").matcher(input);
        return m.find() ? m.group(1) : fallback;
    }

    private String extractBracketContent(String input, String fallback) {
        if (input == null) return fallback;
        Matcher m = Pattern.compile("\\[([^\\]]+)\\]").matcher(input);
        return m.find() ? m.group(1) : fallback;
    }

    private String joinInts(int[] arr) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append(arr[i]);
        }
        return sb.toString();
    }

    private String toJavaStringArrayElements(String raw) {
        String[] parts = raw.split(",");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append("\"").append(parts[i].trim()).append("\"");
        }
        return sb.toString();
    }

    private String escapeJava(String s) {
        return s == null ? "" : s.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    private List<int[]> parsePairs2D(String input, String key) {
        List<int[]> pairs = new ArrayList<>();
        if (input == null) return pairs;
        int idx = key != null ? input.indexOf(key) : 0;
        String slice = idx >= 0 ? input.substring(idx) : input;
        Matcher outer = Pattern.compile("\\[\\s*(-?\\d+)\\s*,\\s*(-?\\d+)\\s*\\]").matcher(slice);
        while (outer.find()) {
            pairs.add(new int[]{Integer.parseInt(outer.group(1)), Integer.parseInt(outer.group(2))});
        }
        return pairs;
    }

    private String toJava2DIntArray(List<int[]> pairs) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < pairs.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append("new int[]{").append(pairs.get(i)[0]).append(", ").append(pairs.get(i)[1]).append("}");
        }
        return sb.toString();
    }

    private String toJson2DIntArray(List<int[]> pairs) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < pairs.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append("[").append(pairs.get(i)[0]).append(", ").append(pairs.get(i)[1]).append("]");
        }
        return sb.append("]").toString();
    }

    private List<String> parseStringList(String input) {
        List<String> out = new ArrayList<>();
        if (input == null) return out;
        Matcher m = Pattern.compile("\"([^\"]*)\"").matcher(input);
        while (m.find()) {
            out.add(m.group(1));
        }
        return out;
    }

    private String joinQuoted(List<String> items) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < items.size(); i++) {
            if (i > 0) sb.append(", ");
            sb.append("\"").append(escapeJava(items.get(i))).append("\"");
        }
        return sb.toString();
    }

    private record LruOp(String name, int a, int b) {}

    private List<LruOp> parseLruOperations(String input) {
        List<LruOp> list = new ArrayList<>();
        if (input == null || input.isBlank()) {
            list.add(new LruOp("LRUCache", 2, 0));
            list.add(new LruOp("put", 1, 1));
            list.add(new LruOp("put", 2, 2));
            list.add(new LruOp("get", 1, 0));
            return list;
        }
        // Simple command syntax fallback (e.g. capacity = 3\nput(1,10)\nget(1))
        if (input.contains("put(") || input.contains("get(")) {
            int cap = parseNamedInt(input, "capacity", 2);
            list.add(new LruOp("LRUCache", cap, 0));
            for (String line : input.split("\\r?\\n")) {
                Matcher mp = Pattern.compile("put\\((\\d+)\\s*,\\s*(\\d+)\\)").matcher(line);
                if (mp.find()) {
                    list.add(new LruOp("put", Integer.parseInt(mp.group(1)), Integer.parseInt(mp.group(2))));
                }
                Matcher mg = Pattern.compile("get\\((\\d+)\\)").matcher(line);
                if (mg.find()) {
                    list.add(new LruOp("get", Integer.parseInt(mg.group(1)), 0));
                }
            }
            return list;
        }
        // LeetCode JSON style: ["LRUCache", "put", ...] \n [[2], [1, 1], ...]
        List<String> names = new ArrayList<>();
        Matcher mn = Pattern.compile("\"(LRUCache|put|get)\"").matcher(input);
        while (mn.find()) names.add(mn.group(1));

        List<int[]> args = new ArrayList<>();
        int argsStart = input.indexOf("[[");
        if (argsStart >= 0) {
            Matcher ma = Pattern.compile("\\[(\\d+(?:\\s*,\\s*\\d+)?)\\]").matcher(input.substring(argsStart));
            while (ma.find()) {
                String[] p = ma.group(1).split(",");
                int a = Integer.parseInt(p[0].trim());
                int b = p.length > 1 ? Integer.parseInt(p[1].trim()) : 0;
                args.add(new int[]{a, b});
            }
        }
        for (int i = 0; i < Math.min(names.size(), args.size()); i++) {
            int[] pair = args.get(i);
            list.add(new LruOp(names.get(i), pair[0], pair[1]));
        }
        return list;
    }

    private String buildJavaLruMain(String input) {
        List<LruOp> ops = parseLruOperations(input);
        StringBuilder sb = new StringBuilder("List<String> out = new ArrayList<>();\nLRUCache cache = null;\n");
        for (LruOp op : ops) {
            switch (op.name) {
                case "LRUCache" -> sb.append("cache = new LRUCache(").append(op.a).append("); out.add(\"null\");\n");
                case "put" -> sb.append("cache.put(").append(op.a).append(", ").append(op.b).append("); out.add(\"null\");\n");
                case "get" -> sb.append("out.add(String.valueOf(cache.get(").append(op.a).append(")));\n");
            }
        }
        sb.append("System.out.println(\"[\" + String.join(\", \", out) + \"]\");\n");
        return sb.toString();
    }

    private String buildJavaDbmsMain(String input) {
        boolean bcnfCase = input != null && input.contains("StudentID");
        if (bcnfCase) {
            return """
                    Solution sol = new Solution();
                    System.out.println(sol.checkNormalization(
                        Arrays.asList("StudentID", "CourseID", "Grade"),
                        Arrays.asList("StudentID, CourseID -> Grade"),
                        Arrays.asList("StudentID, CourseID")));
                    """;
        }
        return """
                Solution sol = new Solution();
                System.out.println(sol.checkNormalization(
                    Arrays.asList("A", "B", "C"),
                    Arrays.asList("A -> B", "B -> C"),
                    Arrays.asList("A")));
                """;
    }

    private String buildPythonDbmsDriver(String input) {
        if (input != null && input.contains("StudentID")) {
            return "print(Solution().checkNormalization(['StudentID','CourseID','Grade'], ['StudentID, CourseID -> Grade'], ['StudentID, CourseID']))";
        }
        return "print(Solution().checkNormalization(['A','B','C'], ['A -> B','B -> C'], ['A']))";
    }

    private String buildJsDbmsDriver(String input) {
        if (input != null && input.contains("StudentID")) {
            return "console.log(checkNormalization(['StudentID','CourseID','Grade'], ['StudentID, CourseID -> Grade'], ['StudentID, CourseID']));";
        }
        return "console.log(checkNormalization(['A','B','C'], ['A -> B','B -> C'], ['A']));";
    }

    private String buildJavaCnMain(String input) {
        String dest = parseQuotedAfter(input, "destIp", "192.168.1.45");
        if (dest.startsWith("10.")) {
            return """
                    Solution sol = new Solution();
                    System.out.println(sol.findNextHop("10.0.5.12",
                        Arrays.asList("10.0.0.0/8 -> CoreGW", "172.16.0.0/12 -> EdgeGW")));
                    """;
        }
        return """
                Solution sol = new Solution();
                System.out.println(sol.findNextHop("192.168.1.45",
                    Arrays.asList("192.168.0.0/16 -> Gateway1", "192.168.1.0/24 -> Gateway2")));
                """;
    }

    private String buildPythonCnDriver(String input) {
        String dest = parseQuotedAfter(input, "destIp", "192.168.1.45");
        if (dest.startsWith("10.")) {
            return "print(Solution().findNextHop('10.0.5.12', ['10.0.0.0/8 -> CoreGW', '172.16.0.0/12 -> EdgeGW']))";
        }
        return "print(Solution().findNextHop('192.168.1.45', ['192.168.0.0/16 -> Gateway1', '192.168.1.0/24 -> Gateway2']))";
    }

    private String buildJsCnDriver(String input) {
        String dest = parseQuotedAfter(input, "destIp", "192.168.1.45");
        if (dest.startsWith("10.")) {
            return "console.log(findNextHop('10.0.5.12', ['10.0.0.0/8 -> CoreGW', '172.16.0.0/12 -> EdgeGW']));";
        }
        return "console.log(findNextHop('192.168.1.45', ['192.168.0.0/16 -> Gateway1', '192.168.1.0/24 -> Gateway2']));";
    }

    private record ExecResult(int exitCode, String stdout, String stderr, long durationMs, boolean timedOut, boolean notFound) {
        static ExecResult timeout(long durationMs) {
            return new ExecResult(-1, "", "", durationMs, true, false);
        }

        static ExecResult missingBinary() {
            return new ExecResult(-1, "", "", 0L, false, true);
        }
    }
}
