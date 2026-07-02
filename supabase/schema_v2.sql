-- AlgoMentor schema migration v2
-- Run this AFTER schema.sql, in Supabase SQL Editor -> New query -> Run.
-- Adds: concept intro/resource content, a curated problems table per concept,
-- and a link from problems_logged to a specific curated problem.

-- 1. Give each concept a short intro and one external resource link, shown
-- to a learner who hasn't started that concept yet (or is still weak in it).
alter table public.concepts add column if not exists intro_text text;
alter table public.concepts add column if not exists resource_url text;

-- 2. Curated problems per concept. This is a hand-picked list, not a full
-- problem bank — depth over breadth, and it's why v1 doesn't need its own
-- code judge. Users solve on the source site and report back.
create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.concepts (id) on delete cascade,
  name text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  source text not null check (source in ('leetcode', 'gfg')),
  external_url text not null,
  sort_order int not null default 0
);

create index if not exists problems_concept_id_idx on public.problems (concept_id);

alter table public.problems enable row level security;

create policy "problems are readable by anyone"
  on public.problems for select
  using (true);

-- 3. Link a log entry to the curated problem it came from (nullable — manual
-- /log entries with a free-typed problem_name still work and don't need this).
alter table public.problems_logged
  add column if not exists problem_id uuid references public.problems (id) on delete set null;

create index if not exists problems_logged_problem_id_idx on public.problems_logged (problem_id);

-- 4. Seed concept intros + resource links (YouTube search links, since a
-- specific pinned video URL can go dead — search stays valid indefinitely).
update public.concepts set
  intro_text = 'Start here: Arrays are contiguous blocks of memory you can access by index in O(1). Most patterns you''ll reuse everywhere (two pointers, prefix sums, sliding window) are first learned on arrays.',
  resource_url = 'https://www.youtube.com/results?search_query=arrays+data+structure+explained'
where slug = 'arrays';

update public.concepts set
  intro_text = 'Strings behave like arrays of characters, but watch for immutability costs (concatenation in a loop) and edge cases like empty strings, unicode, and whitespace.',
  resource_url = 'https://www.youtube.com/results?search_query=string+algorithms+explained'
where slug = 'strings';

update public.concepts set
  intro_text = 'Binary search cuts your search space in half each step — O(log n). The hard part is rarely the core loop; it''s recognizing when a problem is "secretly" a binary search (search on the answer).',
  resource_url = 'https://www.youtube.com/results?search_query=binary+search+algorithm+explained'
where slug = 'binary-search';

update public.concepts set
  intro_text = 'Recursion solves a problem by solving smaller versions of itself. Nail down the base case first, then trust the recursive call to handle the smaller subproblem correctly.',
  resource_url = 'https://www.youtube.com/results?search_query=recursion+explained+programming'
where slug = 'recursion';

update public.concepts set
  intro_text = 'Sliding window turns an O(n²) brute-force scan into O(n) by growing and shrinking a window over the data instead of restarting from scratch each time.',
  resource_url = 'https://www.youtube.com/results?search_query=sliding+window+technique+explained'
where slug = 'sliding-window';

update public.concepts set
  intro_text = 'Trees are hierarchical — most problems come down to choosing the right traversal (DFS pre/in/post-order, or BFS level-order) for what you''re trying to compute.',
  resource_url = 'https://www.youtube.com/results?search_query=binary+tree+traversal+explained'
where slug = 'trees';

update public.concepts set
  intro_text = 'Graphs generalize trees to allow cycles and multiple paths. Get comfortable with DFS, BFS, and representing a graph as an adjacency list before tackling shortest-path or topological-sort problems.',
  resource_url = 'https://www.youtube.com/results?search_query=graph+algorithms+dfs+bfs+explained'
where slug = 'graphs';

update public.concepts set
  intro_text = 'Dynamic programming solves problems by breaking them into overlapping subproblems and caching results. If you can write the brute-force recursion, you''re most of the way to the DP solution — add memoization.',
  resource_url = 'https://www.youtube.com/results?search_query=dynamic+programming+explained+for+beginners'
where slug = 'dynamic-programming';

-- 5. Seed curated problems, ~10 per concept, ordered roughly easy-to-hard.
insert into public.problems (concept_id, name, difficulty, source, external_url, sort_order)
select c.id, p.name, p.difficulty, p.source, p.external_url, p.sort_order
from public.concepts c
join (values
  -- Arrays
  ('arrays', 'Two Sum', 'easy', 'leetcode', 'https://leetcode.com/problems/two-sum/', 1),
  ('arrays', 'Best Time to Buy and Sell Stock', 'easy', 'leetcode', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', 2),
  ('arrays', 'Contains Duplicate', 'easy', 'leetcode', 'https://leetcode.com/problems/contains-duplicate/', 3),
  ('arrays', 'Product of Array Except Self', 'medium', 'leetcode', 'https://leetcode.com/problems/product-of-array-except-self/', 4),
  ('arrays', 'Maximum Subarray', 'medium', 'leetcode', 'https://leetcode.com/problems/maximum-subarray/', 5),
  ('arrays', '3Sum', 'medium', 'leetcode', 'https://leetcode.com/problems/3sum/', 6),
  ('arrays', 'Container With Most Water', 'medium', 'leetcode', 'https://leetcode.com/problems/container-with-most-water/', 7),
  ('arrays', 'Merge Intervals', 'medium', 'leetcode', 'https://leetcode.com/problems/merge-intervals/', 8),
  ('arrays', 'Rotate Array', 'medium', 'leetcode', 'https://leetcode.com/problems/rotate-array/', 9),
  ('arrays', 'Find Minimum in Rotated Sorted Array', 'medium', 'leetcode', 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', 10),

  -- Strings
  ('strings', 'Valid Anagram', 'easy', 'leetcode', 'https://leetcode.com/problems/valid-anagram/', 1),
  ('strings', 'Valid Palindrome', 'easy', 'leetcode', 'https://leetcode.com/problems/valid-palindrome/', 2),
  ('strings', 'Valid Parentheses', 'easy', 'leetcode', 'https://leetcode.com/problems/valid-parentheses/', 3),
  ('strings', 'Longest Substring Without Repeating Characters', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', 4),
  ('strings', 'Longest Palindromic Substring', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-palindromic-substring/', 5),
  ('strings', 'Group Anagrams', 'medium', 'leetcode', 'https://leetcode.com/problems/group-anagrams/', 6),
  ('strings', 'String to Integer (atoi)', 'medium', 'leetcode', 'https://leetcode.com/problems/string-to-integer-atoi/', 7),
  ('strings', 'Palindromic Substrings', 'medium', 'leetcode', 'https://leetcode.com/problems/palindromic-substrings/', 8),
  ('strings', 'Minimum Window Substring', 'hard', 'leetcode', 'https://leetcode.com/problems/minimum-window-substring/', 9),
  ('strings', 'Text Justification', 'hard', 'leetcode', 'https://leetcode.com/problems/text-justification/', 10),

  -- Binary Search
  ('binary-search', 'Binary Search', 'easy', 'leetcode', 'https://leetcode.com/problems/binary-search/', 1),
  ('binary-search', 'Search Insert Position', 'easy', 'leetcode', 'https://leetcode.com/problems/search-insert-position/', 2),
  ('binary-search', 'Find First and Last Position of Element in Sorted Array', 'medium', 'leetcode', 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', 3),
  ('binary-search', 'Search in Rotated Sorted Array', 'medium', 'leetcode', 'https://leetcode.com/problems/search-in-rotated-sorted-array/', 4),
  ('binary-search', 'Search a 2D Matrix', 'medium', 'leetcode', 'https://leetcode.com/problems/search-a-2d-matrix/', 5),
  ('binary-search', 'Find Peak Element', 'medium', 'leetcode', 'https://leetcode.com/problems/find-peak-element/', 6),
  ('binary-search', 'Koko Eating Bananas', 'medium', 'leetcode', 'https://leetcode.com/problems/koko-eating-bananas/', 7),
  ('binary-search', 'Capacity To Ship Packages Within D Days', 'medium', 'leetcode', 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', 8),
  ('binary-search', 'Split Array Largest Sum', 'hard', 'leetcode', 'https://leetcode.com/problems/split-array-largest-sum/', 9),
  ('binary-search', 'Median of Two Sorted Arrays', 'hard', 'leetcode', 'https://leetcode.com/problems/median-of-two-sorted-arrays/', 10),

  -- Recursion
  ('recursion', 'Fibonacci Number', 'easy', 'leetcode', 'https://leetcode.com/problems/fibonacci-number/', 1),
  ('recursion', 'Climbing Stairs', 'easy', 'leetcode', 'https://leetcode.com/problems/climbing-stairs/', 2),
  ('recursion', 'Power of x to n', 'medium', 'leetcode', 'https://leetcode.com/problems/powx-n/', 3),
  ('recursion', 'Subsets', 'medium', 'leetcode', 'https://leetcode.com/problems/subsets/', 4),
  ('recursion', 'Permutations', 'medium', 'leetcode', 'https://leetcode.com/problems/permutations/', 5),
  ('recursion', 'Combination Sum', 'medium', 'leetcode', 'https://leetcode.com/problems/combination-sum/', 6),
  ('recursion', 'Generate Parentheses', 'medium', 'leetcode', 'https://leetcode.com/problems/generate-parentheses/', 7),
  ('recursion', 'Letter Combinations of a Phone Number', 'medium', 'leetcode', 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', 8),
  ('recursion', 'Tower of Hanoi', 'medium', 'gfg', 'https://www.geeksforgeeks.org/dsa/c-program-for-tower-of-hanoi/', 9),
  ('recursion', 'N-Queens', 'hard', 'leetcode', 'https://leetcode.com/problems/n-queens/', 10),

  -- Sliding Window
  ('sliding-window', 'Maximum Sum Subarray of Size K', 'easy', 'gfg', 'https://www.geeksforgeeks.org/dsa/window-sliding-technique/', 1),
  ('sliding-window', 'Longest Substring Without Repeating Characters', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', 2),
  ('sliding-window', 'Fruit Into Baskets', 'medium', 'leetcode', 'https://leetcode.com/problems/fruit-into-baskets/', 3),
  ('sliding-window', 'Longest Repeating Character Replacement', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-repeating-character-replacement/', 4),
  ('sliding-window', 'Permutation in String', 'medium', 'leetcode', 'https://leetcode.com/problems/permutation-in-string/', 5),
  ('sliding-window', 'Max Consecutive Ones III', 'medium', 'leetcode', 'https://leetcode.com/problems/max-consecutive-ones-iii/', 6),
  ('sliding-window', 'Minimum Size Subarray Sum', 'medium', 'leetcode', 'https://leetcode.com/problems/minimum-size-subarray-sum/', 7),
  ('sliding-window', 'Sliding Window Maximum', 'hard', 'leetcode', 'https://leetcode.com/problems/sliding-window-maximum/', 8),
  ('sliding-window', 'Minimum Window Substring', 'hard', 'leetcode', 'https://leetcode.com/problems/minimum-window-substring/', 9),
  ('sliding-window', 'Subarrays with K Different Integers', 'hard', 'leetcode', 'https://leetcode.com/problems/subarrays-with-k-different-integers/', 10),

  -- Trees
  ('trees', 'Maximum Depth of Binary Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', 1),
  ('trees', 'Same Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/same-tree/', 2),
  ('trees', 'Invert Binary Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/invert-binary-tree/', 3),
  ('trees', 'Binary Tree Level Order Traversal', 'medium', 'leetcode', 'https://leetcode.com/problems/binary-tree-level-order-traversal/', 4),
  ('trees', 'Validate Binary Search Tree', 'medium', 'leetcode', 'https://leetcode.com/problems/validate-binary-search-tree/', 5),
  ('trees', 'Lowest Common Ancestor of a Binary Search Tree', 'medium', 'leetcode', 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', 6),
  ('trees', 'Binary Tree Right Side View', 'medium', 'leetcode', 'https://leetcode.com/problems/binary-tree-right-side-view/', 7),
  ('trees', 'Construct Binary Tree from Preorder and Inorder Traversal', 'medium', 'leetcode', 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', 8),
  ('trees', 'Diameter of Binary Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/diameter-of-binary-tree/', 9),
  ('trees', 'Serialize and Deserialize Binary Tree', 'hard', 'leetcode', 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', 10),

  -- Graphs
  ('graphs', 'Number of Islands', 'medium', 'leetcode', 'https://leetcode.com/problems/number-of-islands/', 1),
  ('graphs', 'Clone Graph', 'medium', 'leetcode', 'https://leetcode.com/problems/clone-graph/', 2),
  ('graphs', 'Course Schedule', 'medium', 'leetcode', 'https://leetcode.com/problems/course-schedule/', 3),
  ('graphs', 'Pacific Atlantic Water Flow', 'medium', 'leetcode', 'https://leetcode.com/problems/pacific-atlantic-water-flow/', 4),
  ('graphs', 'Graph Valid Tree', 'medium', 'gfg', 'https://www.geeksforgeeks.org/dsa/check-given-graph-tree/', 5),
  ('graphs', 'Rotting Oranges', 'medium', 'leetcode', 'https://leetcode.com/problems/rotting-oranges/', 6),
  ('graphs', 'Word Ladder', 'hard', 'leetcode', 'https://leetcode.com/problems/word-ladder/', 7),
  ('graphs', 'Redundant Connection', 'medium', 'leetcode', 'https://leetcode.com/problems/redundant-connection/', 8),
  ('graphs', 'Network Delay Time', 'medium', 'leetcode', 'https://leetcode.com/problems/network-delay-time/', 9),
  ('graphs', 'Alien Dictionary', 'hard', 'gfg', 'https://www.geeksforgeeks.org/dsa/given-sorted-dictionary-find-precedence-characters/', 10),

  -- Dynamic Programming
  ('dynamic-programming', 'Climbing Stairs', 'easy', 'leetcode', 'https://leetcode.com/problems/climbing-stairs/', 1),
  ('dynamic-programming', 'House Robber', 'medium', 'leetcode', 'https://leetcode.com/problems/house-robber/', 2),
  ('dynamic-programming', 'Coin Change', 'medium', 'leetcode', 'https://leetcode.com/problems/coin-change/', 3),
  ('dynamic-programming', 'Longest Increasing Subsequence', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-increasing-subsequence/', 4),
  ('dynamic-programming', 'Longest Common Subsequence', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-common-subsequence/', 5),
  ('dynamic-programming', 'Word Break', 'medium', 'leetcode', 'https://leetcode.com/problems/word-break/', 6),
  ('dynamic-programming', 'Combination Sum IV', 'medium', 'leetcode', 'https://leetcode.com/problems/combination-sum-iv/', 7),
  ('dynamic-programming', 'Decode Ways', 'medium', 'leetcode', 'https://leetcode.com/problems/decode-ways/', 8),
  ('dynamic-programming', 'Unique Paths', 'medium', 'leetcode', 'https://leetcode.com/problems/unique-paths/', 9),
  ('dynamic-programming', 'Edit Distance', 'hard', 'leetcode', 'https://leetcode.com/problems/edit-distance/', 10)
) as p(concept_slug, name, difficulty, source, external_url, sort_order)
  on p.concept_slug = c.slug
where not exists (
  select 1 from public.problems existing
  where existing.concept_id = c.id and existing.name = p.name
);
