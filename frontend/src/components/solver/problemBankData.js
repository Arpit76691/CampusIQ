// Problem Bank Definition with real problem statements, examples, constraints & multi-language starter templates

export const PROBLEM_BANK = [
  {
    id: 1,
    title: 'Two Sum Problem',
    category: 'DSA',
    difficulty: 'Easy',
    points: 100,
    solvedCount: 1420,
    acceptance: '84.2%',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.',
    examples: [
      {
        id: 1,
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        id: 2,
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        
        return new int[] {};
    }
}
`,
      python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        # Write your code here
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your code here
        
        return {};
    }
};
`,
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    // Write your code here
    
    return [];
}
`
    }
  },
  {
    id: 2,
    title: 'Binary Tree Zigzag Level Order Traversal',
    category: 'DSA',
    difficulty: 'Medium',
    points: 150,
    solvedCount: 890,
    acceptance: '62.5%',
    description: 'Given the root of a binary tree, return the zigzag level order traversal of its nodes\' values. (i.e., from left to right, then right to left for the next level and alternate between).',
    examples: [
      {
        id: 1,
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: '[[3], [20, 9], [15, 7]]',
        explanation: 'Level 1: [3], Level 2 (reversed): [20, 9], Level 3: [15, 7].'
      },
      {
        id: 2,
        input: 'root = [1]',
        output: '[[1]]',
        explanation: 'Single root node.'
      }
    ],
    constraints: [
      'The number of nodes in the tree is in the range [0, 2000].',
      '-100 <= Node.val <= 100'
    ],
    starterCode: {
      java: `import java.util.*;

// Definition for a binary tree node:
// class TreeNode { int val; TreeNode left; TreeNode right; }

public class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        // Write your zigzag BFS / DFS solution here
        
        return new ArrayList<>();
    }
}
`,
      python: `class Solution:
    def zigzagLevelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        # Write your zigzag traversal here
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
        // Write your solution here
        
        return {};
    }
};
`,
      javascript: `/**
 * @param {TreeNode} root
 * @return {number[][]}
 */
function zigzagLevelOrder(root) {
    // Write your solution here
    
    return [];
}
`
    }
  },
  {
    id: 3,
    title: 'LRU Cache Design',
    category: 'DSA',
    difficulty: 'Hard',
    points: 250,
    solvedCount: 430,
    acceptance: '41.1%',
    description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class with get(key) and put(key, value) operations, both running in O(1) average time complexity.',
    examples: [
      {
        id: 1,
        input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]',
        output: '[null, null, null, 1, null, -1, null, -1, 3, 4]',
        explanation: 'Key 2 is evicted when key 3 is added. Key 1 is evicted when key 4 is added.'
      }
    ],
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10^4',
      '0 <= value <= 10^5',
      'At most 2 * 10^5 calls will be made to get and put.'
    ],
    starterCode: {
      java: `import java.util.*;

public class LRUCache {
    public LRUCache(int capacity) {
        // Initialize cache with capacity
    }
    
    public int get(int key) {
        // Return value if exists, else -1
        return -1;
    }
    
    public void put(int key, int value) {
        // Insert or update key-value pair, evict LRU item if capacity exceeded
    }
}
`,
      python: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity

    def get(self, key: int) -> int:
        return -1

    def put(self, key: int, value: int) -> None:
        pass
`,
      cpp: `class LRUCache {
public:
    LRUCache(int capacity) {
        
    }
    
    int get(int key) {
        return -1;
    }
    
    void put(int key, int value) {
        
    }
};
`,
      javascript: `class LRUCache {
    /**
     * @param {number} capacity
     */
    constructor(capacity) {
        this.capacity = capacity;
    }

    /** 
     * @param {number} key
     * @return {number}
     */
    get(key) {
        return -1;
    }

    /** 
     * @param {number} key 
     * @param {number} value
     * @return {void}
     */
    put(key, value) {
        
    }
}
`
    }
  },
  {
    id: 4,
    title: 'BCNF & 3NF Normalization Checker',
    category: 'DBMS',
    difficulty: 'Medium',
    points: 120,
    solvedCount: 650,
    acceptance: '71.8%',
    description: 'Given a relational schema R, a set of Functional Dependencies (FDs) F, and Candidate Keys K, determine whether R is in Boyce-Codd Normal Form (BCNF) or Third Normal Form (3NF).\n\nReturn "BCNF", "3NF", or "VIOLATION" along with the violating functional dependency.',
    examples: [
      {
        id: 1,
        input: 'R = [A, B, C], FDs = ["A -> B", "B -> C"], CandidateKeys = ["A"]',
        output: '"VIOLATION"',
        explanation: 'FD "B -> C" violates 3NF because B is not a superkey and C is not a prime attribute.'
      },
      {
        id: 2,
        input: 'R = [StudentID, CourseID, Grade], FDs = ["StudentID, CourseID -> Grade"], CandidateKeys = ["StudentID, CourseID"]',
        output: '"BCNF"',
        explanation: 'Every determinant is a superkey.'
      }
    ],
    constraints: [
      'Attributes in R consist of uppercase letters.',
      '1 <= FDs.length <= 50',
      'Candidate keys are non-empty sets of attributes.'
    ],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public String checkNormalization(List<String> attributes, List<String> fds, List<String> candidateKeys) {
        // Return "BCNF", "3NF", or "VIOLATION"
        
        return "BCNF";
    }
}
`,
      python: `class Solution:
    def checkNormalization(self, attributes: list[str], fds: list[str], candidate_keys: list[str]) -> str:
        # Return "BCNF", "3NF", or "VIOLATION"
        return "BCNF"
`,
      cpp: `#include <vector>
#include <string>
using namespace std;

class Solution {
public:
    string checkNormalization(vector<string>& attributes, vector<string>& fds, vector<string>& candidateKeys) {
        return "BCNF";
    }
};
`,
      javascript: `/**
 * @param {string[]} attributes
 * @param {string[]} fds
 * @param {string[]} candidateKeys
 * @return {string}
 */
function checkNormalization(attributes, fds, candidateKeys) {
    return "BCNF";
}
`
    }
  },
  {
    id: 5,
    title: 'Subnet Mask & IP Routing Calculator',
    category: 'CN',
    difficulty: 'Medium',
    points: 130,
    solvedCount: 520,
    acceptance: '68.0%',
    description: 'Implement an IP longest-prefix matching algorithm for a CIDR routing table.\n\nGiven a destination IP address in dot-decimal notation and an array of CIDR routing rules (e.g., "192.168.1.0/24 -> Gateway A"), return the matching next-hop gateway address.',
    examples: [
      {
        id: 1,
        input: 'destIp = "192.168.1.45", routes = ["192.168.0.0/16 -> Gateway1", "192.168.1.0/24 -> Gateway2"]',
        output: '"Gateway2"',
        explanation: '/24 has longer prefix match than /16.'
      }
    ],
    constraints: [
      'Valid IPv4 addresses only.',
      '1 <= routes.length <= 1000'
    ],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public String findNextHop(String destIp, List<String> routingTable) {
        // Implement CIDR longest prefix match
        
        return "";
    }
}
`,
      python: `class Solution:
    def findNextHop(self, dest_ip: str, routing_table: list[str]) -> str:
        # Longest prefix matching
        return ""
`,
      cpp: `#include <string>
#include <vector>
using namespace std;

class Solution {
public:
    string findNextHop(string destIp, vector<string>& routingTable) {
        return "";
    }
};
`,
      javascript: `/**
 * @param {string} destIp
 * @param {string[]} routingTable
 * @return {string}
 */
function findNextHop(destIp, routingTable) {
    return "";
}
`
    }
  },
  {
    id: 6,
    title: 'Virtual Memory Page Replacement (FIFO vs LRU)',
    category: 'OS',
    difficulty: 'Hard',
    points: 200,
    solvedCount: 380,
    acceptance: '48.9%',
    description: 'Simulate virtual memory page frame allocation and count page faults under either "FIFO" or "LRU" page replacement algorithms.\n\nGiven a reference string of page requests and physical frame capacity, return the total count of page faults occurred.',
    examples: [
      {
        id: 1,
        input: 'pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], frames = 3, algorithm = "LRU"',
        output: '12',
        explanation: 'LRU incurs 12 page faults on this reference string with 3 memory frames.'
      }
    ],
    constraints: [
      '1 <= pages.length <= 10^4',
      '1 <= frames <= 100',
      'algorithm in ["FIFO", "LRU"]'
    ],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int countPageFaults(int[] pages, int frames, String algorithm) {
        // Simulate page replacement and count faults
        
        return 0;
    }
}
`,
      python: `class Solution:
    def countPageFaults(self, pages: list[int], frames: int, algorithm: str) -> int:
        return 0
`,
      cpp: `#include <vector>
#include <string>
using namespace std;

class Solution {
public:
    int countPageFaults(vector<int>& pages, int frames, string algorithm) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number[]} pages
 * @param {number} frames
 * @param {string} algorithm
 * @return {number}
 */
function countPageFaults(pages, frames, algorithm) {
    return 0;
}
`
    }
  },
  {
    id: 7,
    title: 'Debounce & Throttle Implementation',
    category: 'FSD',
    difficulty: 'Medium',
    points: 110,
    solvedCount: 980,
    acceptance: '79.4%',
    description: 'Implement higher-order utility functions for debounce and throttle in JavaScript/TypeScript.\n\n`debounce(fn, delay)` delays invoking fn until after `delay` ms have elapsed since the last time it was invoked.\n`throttle(fn, interval)` ensures fn is invoked at most once per `interval` ms.',
    examples: [
      {
        id: 1,
        input: 'calls at t = [0, 50, 150] ms with debounce delay = 100 ms',
        output: 'invoked once at t = 250 ms',
        explanation: 'The call at 50ms resets the timer; timer finishes at 50 + 100 = 150? No, call at 150 resets to 250ms.'
      }
    ],
    constraints: [
      'delay >= 0',
      'Functions must preserve `this` context and pass all arguments.'
    ],
    starterCode: {
      javascript: `/**
 * @param {Function} fn
 * @param {number} delay
 * @return {Function}
 */
function debounce(fn, delay) {
    let timerId;
    return function(...args) {
        // Implement debounce
    };
}

/**
 * @param {Function} fn
 * @param {number} interval
 * @return {Function}
 */
function throttle(fn, interval) {
    let lastTime = 0;
    return function(...args) {
        // Implement throttle
    };
}
`,
      python: `import time

def debounce(fn, delay):
    # Implement debounce in Python
    pass

def throttle(fn, interval):
    # Implement throttle in Python
    pass
`,
      java: `// Concurrency / Throttling RateLimiter utility
public class Solution {
    // Implement token bucket or debounce utility
}
`,
      cpp: `// Event loop rate limiter
class Solution {
    
};
`
    }
  },
  {
    id: 8,
    title: 'Valid Parentheses',
    category: 'DSA',
    difficulty: 'Easy',
    points: 100,
    solvedCount: 1680,
    acceptance: '86.4%',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets in the exact reverse order.',
    examples: [
      { id: 1, input: 's = "()[]{}"', output: 'true', explanation: 'Each opening bracket is closed cleanly in order.' },
      { id: 2, input: 's = "(]"', output: 'false', explanation: 'Mismatched bracket pair.' }
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists strictly of brackets ()[]{}.'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public boolean isValid(String s) {
        // Write your stack solution here
        return false;
    }
}
`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        # Write your stack solution here
        pass
`,
      cpp: `#include <string>
#include <stack>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        return false;
    }
};
`,
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    return false;
}
`
    }
  },
  {
    id: 9,
    title: 'Maximum Subarray (Kadane)',
    category: 'DSA',
    difficulty: 'Medium',
    points: 140,
    solvedCount: 1210,
    acceptance: '71.8%',
    description: 'Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.',
    examples: [
      { id: 1, input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'The subarray [4, -1, 2, 1] has the largest sum 6.' },
      { id: 2, input: 'nums = [1]', output: '1', explanation: 'Single element array.' }
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    starterCode: {
      java: `public class Solution {
    public int maxSubArray(int[] nums) {
        // Implement Kadane's O(N) algorithm
        return 0;
    }
}
`,
      python: `class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function maxSubArray(nums) {
    return 0;
}
`
    }
  },
  {
    id: 10,
    title: 'Merge Overlapping Intervals',
    category: 'DSA',
    difficulty: 'Medium',
    points: 160,
    solvedCount: 840,
    acceptance: '65.3%',
    description: 'Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals sorted by start time.',
    examples: [
      { id: 1, input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]', output: '[[1, 6], [8, 10], [15, 18]]', explanation: '[1,3] and [2,6] overlap and merge into [1,6].' },
      { id: 2, input: 'intervals = [[1, 4], [4, 5]]', output: '[[1, 5]]', explanation: 'Touching endpoints count as overlapping.' }
    ],
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int[][] merge(int[][] intervals) {
        // Sort intervals and merge overlapping ranges
        return new int[0][0];
    }
}
`,
      python: `class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        pass
`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        return {};
    }
};
`,
      javascript: `/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
function merge(intervals) {
    return [];
}
`
    }
  },
  {
    id: 11,
    title: 'Course Schedule Cycle Detection',
    category: 'DSA',
    difficulty: 'Hard',
    points: 220,
    solvedCount: 530,
    acceptance: '51.4%',
    description: 'There are a total of numCourses courses labeled 0 to numCourses - 1. Given prerequisites where prerequisites[i] = [ai, bi] means you must take bi before ai, return true if it is possible to finish all courses.',
    examples: [
      { id: 1, input: 'numCourses = 2, prerequisites = [[1, 0]]', output: 'true', explanation: 'Take course 0 then course 1.' },
      { id: 2, input: 'numCourses = 2, prerequisites = [[1, 0], [0, 1]]', output: 'false', explanation: 'Cyclic dependency prevents completion.' }
    ],
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= 5000'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        // Topological sort (Kahn's BFS) or DFS 3-color cycle check
        return false;
    }
}
`,
      python: `class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        return false;
    }
};
`,
      javascript: `/**
 * @param {number} numCourses
 * @param {number[][]} prerequisites
 * @return {boolean}
 */
function canFinish(numCourses, prerequisites) {
    return false;
}
`
    }
  },
  {
    id: 12,
    title: 'Token Bucket Rate Limiter',
    category: 'Cloud',
    difficulty: 'Medium',
    points: 150,
    solvedCount: 620,
    acceptance: '68.1%',
    description: 'Simulate a cloud API Gateway token bucket rate limiter.\n\nThe bucket starts full with `capacity` tokens. Each request timestamp in sorted integer seconds refills `(t - lastT) * refillPerSec` tokens capped at `capacity`. If at least 1 token is available, consume 1 token and allow the request; otherwise reject it.\n\nReturn the total number of allowed requests.',
    examples: [
      { id: 1, input: 'capacity = 3, refillPerSec = 1, timestamps = [0, 0, 0, 0, 2, 2, 2]', output: '5', explanation: 'First 3 succeed at t=0 (4th rejected). By t=2, 2 tokens refill so 2 of 3 succeed.' },
      { id: 2, input: 'capacity = 2, refillPerSec = 2, timestamps = [0, 1, 1, 1]', output: '3', explanation: 'Allowed at t=0 and twice at t=1.' }
    ],
    constraints: ['1 <= capacity <= 10^4', 'timestamps is non-decreasing'],
    starterCode: {
      java: `public class Solution {
    public int maxAllowedRequests(int capacity, int refillPerSec, int[] timestamps) {
        // Implement token bucket simulation
        return 0;
    }
}
`,
      python: `class Solution:
    def maxAllowedRequests(self, capacity: int, refillPerSec: int, timestamps: list[int]) -> int:
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int maxAllowedRequests(int capacity, int refillPerSec, vector<int>& timestamps) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number} capacity
 * @param {number} refillPerSec
 * @param {number[]} timestamps
 * @return {number}
 */
function maxAllowedRequests(capacity, refillPerSec, timestamps) {
    return 0;
}
`
    }
  },
  {
    id: 13,
    title: 'Consistent Hashing Ring Lookup',
    category: 'Cloud',
    difficulty: 'Hard',
    points: 240,
    solvedCount: 390,
    acceptance: '54.2%',
    description: 'Given a list of unique server node hashes positioned on a consistent hashing ring (`nodeHashes`, unsorted) and a `keyHash`, return the hash of the server node responsible for the key.\n\nA key is routed clockwise to the smallest node hash `>= keyHash`. If `keyHash` exceeds all node hashes, wrap around to the smallest node hash on the ring.',
    examples: [
      { id: 1, input: 'nodeHashes = [10, 40, 80], keyHash = 45', output: '80', explanation: 'Smallest node hash >= 45 is 80.' },
      { id: 2, input: 'nodeHashes = [10, 40, 80], keyHash = 95', output: '10', explanation: 'Wraps clockwise around the ring to 10.' }
    ],
    constraints: ['1 <= nodeHashes.length <= 10^4', 'nodeHashes contains distinct positive integers.'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int routeKey(int[] nodeHashes, int keyHash) {
        // Sort ring nodes and find clockwise ceiling (or wrap around)
        return 0;
    }
}
`,
      python: `class Solution:
    def routeKey(self, nodeHashes: list[int], keyHash: int) -> int:
        pass
`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    int routeKey(vector<int>& nodeHashes, int keyHash) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number[]} nodeHashes
 * @param {number} keyHash
 * @return {number}
 */
function routeKey(nodeHashes, keyHash) {
    return 0;
}
`
    }
  },
  {
    id: 14,
    title: 'CPU Shortest Job First Scheduler',
    category: 'OS',
    difficulty: 'Medium',
    points: 150,
    solvedCount: 510,
    acceptance: '73.5%',
    description: 'All processes arrive in the OS ready queue at time `t = 0` with CPU burst durations given by `burstTimes`.\n\nUsing non-preemptive Shortest Job First (SJF) scheduling, compute and return the **total waiting time** accumulated across all processes.',
    examples: [
      { id: 1, input: 'burstTimes = [6, 8, 7, 3]', output: '28', explanation: 'Execution order [3, 6, 7, 8] gives waits 0 + 3 + 9 + 16 = 28.' },
      { id: 2, input: 'burstTimes = [5, 2, 1]', output: '4', explanation: 'Execution order [1, 2, 5] gives waits 0 + 1 + 3 = 4.' }
    ],
    constraints: ['1 <= burstTimes.length <= 10^4', '1 <= burstTimes[i] <= 10^4'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int totalWaitingTime(int[] burstTimes) {
        // Sort burst times and accumulate waiting times
        return 0;
    }
}
`,
      python: `class Solution:
    def totalWaitingTime(self, burstTimes: list[int]) -> int:
        pass
`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    int totalWaitingTime(vector<int>& burstTimes) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number[]} burstTimes
 * @return {number}
 */
function totalWaitingTime(burstTimes) {
    return 0;
}
`
    }
  },
  {
    id: 15,
    title: 'Transaction Serializability Checker',
    category: 'DBMS',
    difficulty: 'Hard',
    points: 230,
    solvedCount: 340,
    acceptance: '48.9%',
    description: 'Given a database transaction schedule `ops` formatted as `"R<tx>(<item>)"` or `"W<tx>(<item>)"` (e.g. `"R1(A)"`, `"W2(A)"`), determine whether the schedule is **conflict serializable**.\n\nBuild the precedence graph with directed edges `Ti -> Tj` whenever different transactions `Ti != Tj` perform conflicting operations on the same data item `(R/W, W/R, W/W)` with `Ti` appearing earlier. Return `true` if the precedence graph is acyclic.',
    examples: [
      { id: 1, input: 'ops = ["R1(A)", "W2(A)", "R2(B)", "W1(B)"]', output: 'false', explanation: 'T1 -> T2 on A and T2 -> T1 on B form a cycle.' },
      { id: 2, input: 'ops = ["R1(A)", "W1(A)", "R2(A)", "W2(A)"]', output: 'true', explanation: 'Only T1 -> T2 edge exists; acyclic.' }
    ],
    constraints: ['1 <= ops.length <= 500', 'Transaction IDs are positive integers; items are alphanumeric.'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public boolean isConflictSerializable(String[] ops) {
        // Parse ops into (opType, txId, item) and detect cycle in precedence graph
        return false;
    }
}
`,
      python: `class Solution:
    def isConflictSerializable(self, ops: list[str]) -> bool:
        pass
`,
      cpp: `#include <vector>
#include <string>
using namespace std;

class Solution {
public:
    bool isConflictSerializable(vector<string>& ops) {
        return false;
    }
};
`,
      javascript: `/**
 * @param {string[]} ops
 * @return {boolean}
 */
function isConflictSerializable(ops) {
    return false;
}
`
    }
  },
  {
    id: 16,
    title: 'IPv4 CIDR Subnet Containment',
    category: 'CN',
    difficulty: 'Easy',
    points: 110,
    solvedCount: 910,
    acceptance: '78.0%',
    description: 'Given an IPv4 address string `ip` and a CIDR block string `cidr` (such as `"192.168.1.0/24"`), return `true` if `ip` belongs to the subnet represented by `cidr`, otherwise return `false`.',
    examples: [
      { id: 1, input: 'ip = "192.168.1.42", cidr = "192.168.1.0/24"', output: 'true', explanation: 'First 24 bits match 192.168.1.' },
      { id: 2, input: 'ip = "192.168.2.42", cidr = "192.168.1.0/24"', output: 'false', explanation: 'Third octet differs.' }
    ],
    constraints: ['Valid IPv4 dotted-quad strings', '0 <= prefix <= 32'],
    starterCode: {
      java: `public class Solution {
    public boolean isIpInCidr(String ip, String cidr) {
        // Convert IPv4 octets to 32-bit values and apply subnet bitmask
        return false;
    }
}
`,
      python: `class Solution:
    def isIpInCidr(self, ip: str, cidr: str) -> bool:
        pass
`,
      cpp: `#include <string>
using namespace std;

class Solution {
public:
    bool isIpInCidr(string ip, string cidr) {
        return false;
    }
};
`,
      javascript: `/**
 * @param {string} ip
 * @param {string} cidr
 * @return {boolean}
 */
function isIpInCidr(ip, cidr) {
    return false;
}
`
    }
  },
  {
    id: 17,
    title: 'URL Query Parameter Extractor',
    category: 'FSD',
    difficulty: 'Easy',
    points: 100,
    solvedCount: 1120,
    acceptance: '83.6%',
    description: 'Given a full or relative URL string `url` (possibly including a `#fragment`) and a parameter name `key`, parse the query string and return the value associated with `key`, or `"null"` if the key is not present.',
    examples: [
      { id: 1, input: 'url = "https://campusiq.dev/contests?track=dsa&page=2#top", key = "page"', output: '2', explanation: 'Parameter page equals 2.' },
      { id: 2, input: 'url = "https://campusiq.dev/contests?track=dsa", key = "sort"', output: 'null', explanation: 'sort is absent from the query string.' }
    ],
    constraints: ['Strip any #fragment before parsing', 'Return "null" if key does not exist'],
    starterCode: {
      java: `public class Solution {
    public String extractQueryParam(String url, String key) {
        // Extract query string between ? and # and match key
        return "null";
    }
}
`,
      python: `class Solution:
    def extractQueryParam(self, url: str, key: str) -> str:
        pass
`,
      cpp: `#include <string>
using namespace std;

class Solution {
public:
    string extractQueryParam(string url, string key) {
        return "null";
    }
};
`,
      javascript: `/**
 * @param {string} url
 * @param {string} key
 * @return {string}
 */
function extractQueryParam(url, key) {
    return "null";
}
`
    }
  },
  {
    id: 18,
    title: 'Longest Increasing Subsequence',
    category: 'DSA',
    difficulty: 'Medium',
    points: 170,
    solvedCount: 760,
    acceptance: '61.2%',
    description: 'Given an integer array `nums`, return the length of the longest strictly increasing subsequence.',
    examples: [
      { id: 1, input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4', explanation: 'The LIS is [2, 3, 7, 101], length 4.' },
      { id: 2, input: 'nums = [0, 1, 0, 3, 2, 3]', output: '4', explanation: 'Longest strictly increasing subsequence has length 4.' }
    ],
    constraints: ['1 <= nums.length <= 2500', '-10^4 <= nums[i] <= 10^4'],
    starterCode: {
      java: `import java.util.*;

public class Solution {
    public int lengthOfLIS(int[] nums) {
        // DP O(N^2) or patience sorting binary search O(N log N)
        return 0;
    }
}
`,
      python: `class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        pass
`,
      cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        return 0;
    }
};
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function lengthOfLIS(nums) {
    return 0;
}
`
    }
  }
];

export const getProblemById = (id) => {
  const numericId = parseInt(id, 10);
  return PROBLEM_BANK.find(p => p.id === numericId) || PROBLEM_BANK[0];
};
