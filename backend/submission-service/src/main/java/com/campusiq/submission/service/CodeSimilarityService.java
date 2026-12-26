package com.campusiq.submission.service;

import com.campusiq.submission.dto.SimilarityMatch;
import com.campusiq.submission.model.Submission;
import com.campusiq.submission.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class CodeSimilarityService {

    private static final int SHINGLE_SIZE = 3;
    private static final int FLAG_THRESHOLD_PERCENT = 75;
    private static final Pattern TOKEN_PATTERN = Pattern.compile("[A-Za-z_][A-Za-z0-9_]*|\\d+|==|!=|<=|>=|&&|\\|\\||[{}()\\[\\];,+\\-*/=<>]");

    private static final Set<String> KEYWORDS = Set.of(
            "public", "private", "class", "static", "void", "int", "long", "boolean", "return",
            "for", "while", "if", "else", "new", "import", "def", "in", "not", "and", "or",
            "function", "const", "let", "var", "using", "namespace", "std", "vector", "map"
    );

    private final SubmissionRepository submissionRepository;

    public List<SimilarityMatch> analyzeContest(Long contestId) {
        List<Submission> submissions = submissionRepository.findByContestId(contestId);
        return compareSubmissions(submissions);
    }

    public List<SimilarityMatch> compareSubmissions(List<Submission> submissions) {
        if (submissions == null || submissions.size() < 2) {
            return List.of();
        }

        // Keep latest submission per (userId, problemId) so a user's own retries are not compared against themselves
        Map<String, Submission> latestPerUserProblem = new LinkedHashMap<>();
        for (Submission sub : submissions) {
            if (sub.getUserId() == null || sub.getProblemId() == null || sub.getAnswer() == null || sub.getAnswer().isBlank()) {
                continue;
            }
            String key = sub.getProblemId() + ":" + sub.getUserId();
            Submission existing = latestPerUserProblem.get(key);
            if (existing == null || (sub.getId() != null && existing.getId() != null && sub.getId() > existing.getId())) {
                latestPerUserProblem.put(key, sub);
            }
        }

        List<Submission> candidates = new ArrayList<>(latestPerUserProblem.values());
        Map<Long, Set<String>> shinglesBySub = new HashMap<>();
        for (Submission s : candidates) {
            shinglesBySub.put(s.getId(), buildShingles(tokenizeNormalized(s.getAnswer())));
        }

        List<SimilarityMatch> matches = new ArrayList<>();
        for (int i = 0; i < candidates.size(); i++) {
            Submission a = candidates.get(i);
            for (int j = i + 1; j < candidates.size(); j++) {
                Submission b = candidates.get(j);
                if (!Objects.equals(a.getProblemId(), b.getProblemId())) continue;
                if (Objects.equals(a.getUserId(), b.getUserId())) continue;

                int pct = computeJaccardPercent(shinglesBySub.get(a.getId()), shinglesBySub.get(b.getId()));
                if (pct >= 40) {
                    matches.add(SimilarityMatch.builder()
                            .problemId(a.getProblemId())
                            .submissionAId(a.getId())
                            .submissionBId(b.getId())
                            .userAId(a.getUserId())
                            .userBId(b.getUserId())
                            .language(a.getLanguage() != null ? a.getLanguage() : b.getLanguage())
                            .similarityPercent(pct)
                            .flagged(pct >= FLAG_THRESHOLD_PERCENT)
                            .build());
                }
            }
        }

        matches.sort(Comparator.comparingInt(SimilarityMatch::getSimilarityPercent).reversed());
        return matches;
    }

    List<String> tokenizeNormalized(String code) {
        if (code == null) return List.of();
        String stripped = code
                .replaceAll("//.*", " ")
                .replaceAll("#.*", " ")
                .replaceAll("(?s)/\\*.*?\\*/", " ");
        Matcher m = TOKEN_PATTERN.matcher(stripped);
        List<String> tokens = new ArrayList<>();
        while (m.find()) {
            String tok = m.group();
            if (KEYWORDS.contains(tok) || !Character.isLetter(tok.charAt(0))) {
                tokens.add(tok);
            } else {
                // Normalize user-chosen identifiers to detect variable-renamed clones
                tokens.add("$ID");
            }
        }
        return tokens;
    }

    Set<String> buildShingles(List<String> tokens) {
        Set<String> shingles = new HashSet<>();
        if (tokens.size() < SHINGLE_SIZE) {
            if (!tokens.isEmpty()) shingles.add(String.join("|", tokens));
            return shingles;
        }
        for (int i = 0; i <= tokens.size() - SHINGLE_SIZE; i++) {
            shingles.add(tokens.get(i) + "|" + tokens.get(i + 1) + "|" + tokens.get(i + 2));
        }
        return shingles;
    }

    int computeJaccardPercent(Set<String> a, Set<String> b) {
        if (a == null || b == null || a.isEmpty() || b.isEmpty()) return 0;
        int intersection = 0;
        for (String item : a) {
            if (b.contains(item)) intersection++;
        }
        int union = a.size() + b.size() - intersection;
        if (union == 0) return 0;
        return (int) Math.round((intersection * 100.0) / union);
    }
}
