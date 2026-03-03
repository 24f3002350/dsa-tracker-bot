-- Seed: DSA Roadmap — 20 topics, ~120 curated LeetCode questions
-- Uses INSERT OR IGNORE so it's safe to run multiple times.

-- ══════════════ TOPICS ══════════════

INSERT OR IGNORE INTO topics (name, display_name, category, sort_order, description) VALUES
  ('arrays',        'Arrays & Hashing',       'basic',    1,  'Fundamentals of arrays, hashmaps, and frequency counting'),
  ('twopointers',   'Two Pointers',           'basic',    2,  'Converging and diverging pointer techniques'),
  ('slidingwindow', 'Sliding Window',         'basic',    3,  'Fixed and variable size window patterns'),
  ('stack',         'Stack',                  'basic',    4,  'Stack-based parsing, monotonic stacks'),
  ('binarysearch',  'Binary Search',          'basic',    5,  'Search on sorted arrays and answer spaces'),
  ('linkedlist',    'Linked List',            'basic',    6,  'Singly/doubly linked list manipulation'),
  ('strings',       'Strings',               'basic',    7,  'String processing and pattern matching'),
  ('sorting',       'Recursion & Sorting',    'basic',    8,  'Sorting algorithms and recursion patterns'),
  ('bits',          'Bit Manipulation',       'basic',    9,  'Bitwise operations and tricks'),
  ('math',          'Math & Geometry',        'basic',    10, 'Number theory, matrix operations'),
  ('trees',         'Trees',                  'advanced', 11, 'Binary trees, BST, tree traversals'),
  ('heap',          'Heap / Priority Queue',  'advanced', 12, 'Min/max heaps, top-K problems'),
  ('backtracking',  'Backtracking',           'advanced', 13, 'Exhaustive search with pruning'),
  ('graphs',        'Graphs',                'advanced', 14, 'BFS, DFS, connected components'),
  ('dp',            'Dynamic Programming',    'advanced', 15, '1D and 2D DP, memoization, tabulation'),
  ('greedy',        'Greedy',                'advanced', 16, 'Locally optimal choices'),
  ('intervals',     'Intervals',             'advanced', 17, 'Merge, insert, overlap problems'),
  ('tries',         'Tries',                 'advanced', 18, 'Prefix trees and word search'),
  ('advgraphs',     'Advanced Graphs',        'advanced', 19, 'Shortest path, union-find, topological sort'),
  ('advdp',         'Advanced DP',            'advanced', 20, 'Hard DP patterns, LIS, knapsack variants');

-- ══════════════ QUESTIONS ══════════════
-- topic_id values match the sort_order above (1-20) since AUTOINCREMENT starts at 1.

-- ── 1. Arrays & Hashing (8) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (1, 'two-sum',                          'Two Sum',                            'easy',   1),
  (1, 'contains-duplicate',               'Contains Duplicate',                 'easy',   2),
  (1, 'valid-anagram',                    'Valid Anagram',                      'easy',   3),
  (1, 'group-anagrams',                   'Group Anagrams',                     'medium', 4),
  (1, 'top-k-frequent-elements',          'Top K Frequent Elements',            'medium', 5),
  (1, 'product-of-array-except-self',     'Product of Array Except Self',       'medium', 6),
  (1, 'longest-consecutive-sequence',     'Longest Consecutive Sequence',       'medium', 7),
  (1, 'first-missing-positive',           'First Missing Positive',             'hard',   8);

-- ── 2. Two Pointers (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (2, 'valid-palindrome',                 'Valid Palindrome',                   'easy',   1),
  (2, 'move-zeroes',                      'Move Zeroes',                        'easy',   2),
  (2, 'two-sum-ii-input-array-is-sorted', 'Two Sum II',                         'medium', 3),
  (2, '3sum',                             '3Sum',                               'medium', 4),
  (2, 'container-with-most-water',        'Container With Most Water',          'medium', 5),
  (2, 'trapping-rain-water',              'Trapping Rain Water',                'hard',   6);

-- ── 3. Sliding Window (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (3, 'best-time-to-buy-and-sell-stock',                 'Best Time to Buy and Sell Stock',                'easy',   1),
  (3, 'longest-substring-without-repeating-characters',  'Longest Substring Without Repeating Characters', 'medium', 2),
  (3, 'longest-repeating-character-replacement',         'Longest Repeating Character Replacement',        'medium', 3),
  (3, 'permutation-in-string',                           'Permutation in String',                          'medium', 4),
  (3, 'minimum-window-substring',                        'Minimum Window Substring',                       'hard',   5),
  (3, 'sliding-window-maximum',                          'Sliding Window Maximum',                         'hard',   6);

-- ── 4. Stack (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (4, 'valid-parentheses',                'Valid Parentheses',                  'easy',   1),
  (4, 'min-stack',                        'Min Stack',                          'medium', 2),
  (4, 'evaluate-reverse-polish-notation', 'Evaluate Reverse Polish Notation',   'medium', 3),
  (4, 'daily-temperatures',               'Daily Temperatures',                 'medium', 4),
  (4, 'generate-parentheses',             'Generate Parentheses',               'medium', 5),
  (4, 'largest-rectangle-in-histogram',   'Largest Rectangle in Histogram',     'hard',   6);

-- ── 5. Binary Search (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (5, 'binary-search',                         'Binary Search',                        'easy',   1),
  (5, 'search-insert-position',                'Search Insert Position',               'easy',   2),
  (5, 'search-a-2d-matrix',                    'Search a 2D Matrix',                   'medium', 3),
  (5, 'koko-eating-bananas',                   'Koko Eating Bananas',                  'medium', 4),
  (5, 'find-minimum-in-rotated-sorted-array',  'Find Minimum in Rotated Sorted Array', 'medium', 5),
  (5, 'search-in-rotated-sorted-array',        'Search in Rotated Sorted Array',       'medium', 6);

-- ── 6. Linked List (8) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (6, 'reverse-linked-list',                  'Reverse Linked List',                  'easy',   1),
  (6, 'merge-two-sorted-lists',               'Merge Two Sorted Lists',               'easy',   2),
  (6, 'linked-list-cycle',                    'Linked List Cycle',                    'easy',   3),
  (6, 'remove-nth-node-from-end-of-list',     'Remove Nth Node From End of List',     'medium', 4),
  (6, 'reorder-list',                         'Reorder List',                         'medium', 5),
  (6, 'add-two-numbers',                      'Add Two Numbers',                      'medium', 6),
  (6, 'copy-list-with-random-pointer',        'Copy List with Random Pointer',        'medium', 7),
  (6, 'merge-k-sorted-lists',                 'Merge k Sorted Lists',                 'hard',   8);

-- ── 7. Strings (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (7, 'reverse-string',                                          'Reverse String',                                          'easy',   1),
  (7, 'longest-common-prefix',                                   'Longest Common Prefix',                                   'easy',   2),
  (7, 'find-the-index-of-the-first-occurrence-in-a-string',      'Find the Index of the First Occurrence in a String',      'easy',   3),
  (7, 'longest-palindromic-substring',                           'Longest Palindromic Substring',                           'medium', 4),
  (7, 'string-to-integer-atoi',                                  'String to Integer (atoi)',                                'medium', 5);

-- ── 8. Recursion & Sorting (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (8, 'merge-sorted-array',                   'Merge Sorted Array',                   'easy',   1),
  (8, 'sort-colors',                          'Sort Colors',                          'medium', 2),
  (8, 'sort-list',                            'Sort List',                            'medium', 3),
  (8, 'powx-n',                               'Pow(x, n)',                            'medium', 4),
  (8, 'kth-largest-element-in-an-array',      'Kth Largest Element in an Array',      'medium', 5);

-- ── 9. Bit Manipulation (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (9, 'number-of-1-bits',  'Number of 1 Bits',  'easy', 1),
  (9, 'counting-bits',     'Counting Bits',     'easy', 2),
  (9, 'reverse-bits',      'Reverse Bits',      'easy', 3),
  (9, 'single-number',     'Single Number',     'easy', 4),
  (9, 'missing-number',    'Missing Number',    'easy', 5);

-- ── 10. Math & Geometry (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (10, 'palindrome-number',  'Palindrome Number',  'easy',   1),
  (10, 'roman-to-integer',   'Roman to Integer',   'easy',   2),
  (10, 'plus-one',           'Plus One',           'easy',   3),
  (10, 'rotate-image',       'Rotate Image',       'medium', 4),
  (10, 'spiral-matrix',      'Spiral Matrix',      'medium', 5);

-- ── 11. Trees (10) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (11, 'maximum-depth-of-binary-tree',                                'Maximum Depth of Binary Tree',                              'easy',   1),
  (11, 'same-tree',                                                   'Same Tree',                                                 'easy',   2),
  (11, 'invert-binary-tree',                                          'Invert Binary Tree',                                        'easy',   3),
  (11, 'subtree-of-another-tree',                                     'Subtree of Another Tree',                                   'easy',   4),
  (11, 'binary-tree-level-order-traversal',                           'Binary Tree Level Order Traversal',                         'medium', 5),
  (11, 'validate-binary-search-tree',                                 'Validate Binary Search Tree',                               'medium', 6),
  (11, 'kth-smallest-element-in-a-bst',                               'Kth Smallest Element in a BST',                             'medium', 7),
  (11, 'construct-binary-tree-from-preorder-and-inorder-traversal',   'Construct Binary Tree from Preorder and Inorder Traversal', 'medium', 8),
  (11, 'lowest-common-ancestor-of-a-binary-search-tree',              'Lowest Common Ancestor of a BST',                           'medium', 9),
  (11, 'binary-tree-maximum-path-sum',                                'Binary Tree Maximum Path Sum',                              'hard',   10);

-- ── 12. Heap / Priority Queue (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (12, 'last-stone-weight',                  'Last Stone Weight',                  'easy',   1),
  (12, 'kth-largest-element-in-a-stream',    'Kth Largest Element in a Stream',    'easy',   2),
  (12, 'k-closest-points-to-origin',         'K Closest Points to Origin',         'medium', 3),
  (12, 'task-scheduler',                     'Task Scheduler',                     'medium', 4),
  (12, 'find-median-from-data-stream',       'Find Median from Data Stream',       'hard',   5);

-- ── 13. Backtracking (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (13, 'subsets',                  'Subsets',                  'medium', 1),
  (13, 'combination-sum',         'Combination Sum',          'medium', 2),
  (13, 'permutations',            'Permutations',             'medium', 3),
  (13, 'word-search',             'Word Search',              'medium', 4),
  (13, 'palindrome-partitioning', 'Palindrome Partitioning',  'medium', 5),
  (13, 'n-queens',                'N-Queens',                 'hard',   6);

-- ── 14. Graphs (8) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (14, 'number-of-islands',               'Number of Islands',               'medium', 1),
  (14, 'clone-graph',                     'Clone Graph',                     'medium', 2),
  (14, 'pacific-atlantic-water-flow',     'Pacific Atlantic Water Flow',     'medium', 3),
  (14, 'course-schedule',                 'Course Schedule',                 'medium', 4),
  (14, 'course-schedule-ii',              'Course Schedule II',              'medium', 5),
  (14, 'rotting-oranges',                 'Rotting Oranges',                 'medium', 6),
  (14, 'surrounded-regions',              'Surrounded Regions',              'medium', 7),
  (14, 'word-ladder',                     'Word Ladder',                     'hard',   8);

-- ── 15. Dynamic Programming (10) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (15, 'climbing-stairs',              'Climbing Stairs',              'easy',   1),
  (15, 'min-cost-climbing-stairs',     'Min Cost Climbing Stairs',     'easy',   2),
  (15, 'house-robber',                 'House Robber',                 'medium', 3),
  (15, 'house-robber-ii',              'House Robber II',              'medium', 4),
  (15, 'coin-change',                  'Coin Change',                  'medium', 5),
  (15, 'word-break',                   'Word Break',                   'medium', 6),
  (15, 'decode-ways',                  'Decode Ways',                  'medium', 7),
  (15, 'unique-paths',                 'Unique Paths',                 'medium', 8),
  (15, 'longest-common-subsequence',   'Longest Common Subsequence',   'medium', 9),
  (15, 'edit-distance',                'Edit Distance',                'hard',   10);

-- ── 16. Greedy (6) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (16, 'jump-game',        'Jump Game',        'medium', 1),
  (16, 'jump-game-ii',     'Jump Game II',     'medium', 2),
  (16, 'gas-station',      'Gas Station',      'medium', 3),
  (16, 'partition-labels',  'Partition Labels',  'medium', 4),
  (16, 'hand-of-straights', 'Hand of Straights', 'medium', 5),
  (16, 'candy',            'Candy',            'hard',   6);

-- ── 17. Intervals (4) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (17, 'insert-interval',                                'Insert Interval',                                'medium', 1),
  (17, 'merge-intervals',                                'Merge Intervals',                                'medium', 2),
  (17, 'non-overlapping-intervals',                      'Non-overlapping Intervals',                      'medium', 3),
  (17, 'minimum-number-of-arrows-to-burst-balloons',     'Minimum Number of Arrows to Burst Balloons',     'medium', 4);

-- ── 18. Tries (3) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (18, 'implement-trie-prefix-tree',                       'Implement Trie (Prefix Tree)',                    'medium', 1),
  (18, 'design-add-and-search-words-data-structure',       'Design Add and Search Words Data Structure',      'medium', 2),
  (18, 'word-search-ii',                                   'Word Search II',                                  'hard',   3);

-- ── 19. Advanced Graphs (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (19, 'cheapest-flights-within-k-stops',  'Cheapest Flights Within K Stops',  'medium', 1),
  (19, 'network-delay-time',               'Network Delay Time',               'medium', 2),
  (19, 'redundant-connection',             'Redundant Connection',             'medium', 3),
  (19, 'swim-in-rising-water',             'Swim in Rising Water',             'hard',   4),
  (19, 'reconstruct-itinerary',            'Reconstruct Itinerary',            'hard',   5);

-- ── 20. Advanced DP (5) ──
INSERT OR IGNORE INTO topic_questions (topic_id, leetcode_slug, title, difficulty, sort_order) VALUES
  (20, 'longest-increasing-subsequence',                    'Longest Increasing Subsequence',                  'medium', 1),
  (20, 'best-time-to-buy-and-sell-stock-with-cooldown',     'Best Time to Buy and Sell Stock with Cooldown',   'medium', 2),
  (20, 'target-sum',                                        'Target Sum',                                      'medium', 3),
  (20, 'burst-balloons',                                    'Burst Balloons',                                  'hard',   4),
  (20, 'regular-expression-matching',                       'Regular Expression Matching',                     'hard',   5);
