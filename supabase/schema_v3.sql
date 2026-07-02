-- AlgoMentor schema migration v3.
-- Run AFTER schema.sql, schema_v2a_structure.sql, schema_v2b_seed.sql.
--
-- Adds: a "Patterns" concept (star/number patterns -- common in OA rounds),
-- subtopic grouping within Trees (Binary Tree vs Binary Search Tree),
-- more problems per concept from LeetCode/GFG, verified YouTube channel
-- links (real channels, deep-linked with a search query -- not guessed
-- individual video URLs, which go dead), and Codeforces/CodeChef practice
-- links per concept.

-- 1. New columns.
alter table public.problems add column if not exists subtopic text;
alter table public.concepts add column if not exists codeforces_url text;
alter table public.concepts add column if not exists codechef_url text;

alter table public.problems drop constraint if exists problems_source_check;
alter table public.problems add constraint problems_source_check
  check (source in ('leetcode', 'gfg', 'codeforces', 'codechef'));

-- 2. New concept: Patterns. sort_order 0 so it appears first -- pattern
-- printing is usually the very first thing asked in campus OA rounds.
insert into public.concepts (slug, name, sort_order)
values ('patterns', 'Patterns (Star/Number)', 0)
on conflict (slug) do nothing;

update public.concepts set sort_order = sort_order where slug = 'patterns'; -- no-op, keeps idempotent

-- 3. Verified resource links. @NeetCode and @abdul_bari are real, confirmed
-- channel handles -- these deep-link to a search *within* that channel,
-- which always resolves (unlike a guessed watch?v= video ID that can 404).
update public.concepts set
  intro_text = $$Pattern problems (stars, numbers, pyramids) show up constantly in campus placement OA rounds. They're really just nested loops -- the skill is mapping rows and columns to a visual shape before you write any code.$$,
  resource_url = 'https://www.youtube.com/@abdul_bari/search?query=pattern%20printing',
  codeforces_url = 'https://codeforces.com/problemset?tags=implementation',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'patterns';

update public.concepts set
  resource_url = 'https://www.youtube.com/@NeetCode/search?query=arrays',
  codeforces_url = 'https://codeforces.com/problemset?tags=implementation',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'arrays';

update public.concepts set
  resource_url = 'https://www.youtube.com/@NeetCode/search?query=strings',
  codeforces_url = 'https://codeforces.com/problemset?tags=strings',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'strings';

update public.concepts set
  resource_url = 'https://www.youtube.com/@abdul_bari/search?query=binary%20search',
  codeforces_url = 'https://codeforces.com/problemset?tags=binary%20search',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'binary-search';

update public.concepts set
  resource_url = 'https://www.youtube.com/@abdul_bari/search?query=recursion',
  codeforces_url = 'https://codeforces.com/problemset?tags=divide%20and%20conquer',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'recursion';

update public.concepts set
  resource_url = 'https://www.youtube.com/@NeetCode/search?query=sliding%20window',
  codeforces_url = 'https://codeforces.com/problemset?tags=two%20pointers',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'sliding-window';

update public.concepts set
  resource_url = 'https://www.youtube.com/@NeetCode/search?query=binary%20tree',
  codeforces_url = 'https://codeforces.com/problemset?tags=trees',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'trees';

update public.concepts set
  resource_url = 'https://www.youtube.com/@NeetCode/search?query=graph',
  codeforces_url = 'https://codeforces.com/problemset?tags=graphs',
  codechef_url = 'https://www.codechef.com/practice'
where slug = 'graphs';

update public.concepts set
  resource_url = 'https://www.youtube.com/@abdul_bari/search?query=dynamic%20programming',
  codeforces_url = 'https://codeforces.com/problemset?tags=dp',
  codechef_url = 'https://www.codechef.com/practice/dynamic-programming'
where slug = 'dynamic-programming';

-- 4. Tag existing Trees problems with a subtopic so the UI can group them.
update public.problems set subtopic = 'Binary Tree'
where concept_id = (select id from public.concepts where slug = 'trees')
  and name in (
    'Maximum Depth of Binary Tree', 'Same Tree', 'Invert Binary Tree',
    'Binary Tree Level Order Traversal', 'Binary Tree Right Side View',
    'Construct Binary Tree from Preorder and Inorder Traversal',
    'Diameter of Binary Tree', 'Serialize and Deserialize Binary Tree'
  );

update public.problems set subtopic = 'Binary Search Tree'
where concept_id = (select id from public.concepts where slug = 'trees')
  and name in ('Validate Binary Search Tree', 'Lowest Common Ancestor of a Binary Search Tree');

-- 5. More problems: Patterns (concept), more BST problems (verified GFG
-- links), and additional well-known problems across the existing 8 concepts
-- so each topic has real depth (~15 problems) instead of a thin sample.
insert into public.problems (concept_id, name, difficulty, source, external_url, sort_order, subtopic)
select c.id, p.name, p.difficulty, p.source, p.external_url, p.sort_order, p.subtopic
from public.concepts c
join (values
  -- Patterns (all GFG links individually verified live via search)
  ('patterns', 'Star Pattern (Right Triangle)', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/pattern/1', 1, null),
  ('patterns', 'Triangle Pattern', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/triangle-pattern/1', 2, null),
  ('patterns', 'Triangle Pattern (Variant)', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/triangle-pattern-1661718013/0', 3, null),
  ('patterns', 'Number Pattern', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/number-pattern0517/1', 4, null),
  ('patterns', 'Pattern Printing (Increasing Stars)', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/pattern-printing/0', 5, null),
  ('patterns', 'Print the Pattern (Descending Rows)', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/print-the-pattern-set-1/1', 6, null),
  ('patterns', 'Alphabet Pattern', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/pattern-13116/0', 7, null),
  ('patterns', 'Diamond/Nested Pattern', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/print-the-pattern1025/0', 8, null),

  -- More Trees: Binary Tree
  ('trees', 'Path Sum', 'easy', 'leetcode', 'https://leetcode.com/problems/path-sum/', 11, 'Binary Tree'),
  ('trees', 'Symmetric Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/symmetric-tree/', 12, 'Binary Tree'),
  ('trees', 'Binary Tree Zigzag Level Order Traversal', 'medium', 'leetcode', 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/', 13, 'Binary Tree'),

  -- More Trees: Binary Search Tree (GFG links verified live via search)
  ('trees', 'Search a Node in BST', 'easy', 'gfg', 'https://www.geeksforgeeks.org/problems/search-a-node-in-bst/1', 14, 'Binary Search Tree'),
  ('trees', 'Check for BST', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/check-for-bst/1', 15, 'Binary Search Tree'),
  ('trees', 'Delete a Node from BST', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/delete-a-node-from-bst/1', 16, 'Binary Search Tree'),
  ('trees', 'Binary Tree to BST', 'medium', 'gfg', 'https://www.geeksforgeeks.org/problems/binary-tree-to-bst/1', 17, 'Binary Search Tree'),
  ('trees', 'Convert Sorted Array to Binary Search Tree', 'easy', 'leetcode', 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', 18, 'Binary Search Tree'),
  ('trees', 'Kth Smallest Element in a BST', 'medium', 'leetcode', 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', 19, 'Binary Search Tree'),
  ('trees', 'Insert into a Binary Search Tree', 'medium', 'leetcode', 'https://leetcode.com/problems/insert-into-a-binary-search-tree/', 20, 'Binary Search Tree'),

  -- More Arrays
  ('arrays', 'Trapping Rain Water', 'hard', 'leetcode', 'https://leetcode.com/problems/trapping-rain-water/', 11, null),
  ('arrays', 'Jump Game', 'medium', 'leetcode', 'https://leetcode.com/problems/jump-game/', 12, null),
  ('arrays', 'Gas Station', 'medium', 'leetcode', 'https://leetcode.com/problems/gas-station/', 13, null),
  ('arrays', 'Top K Frequent Elements', 'medium', 'leetcode', 'https://leetcode.com/problems/top-k-frequent-elements/', 14, null),
  ('arrays', 'Two Sum II - Input Array Is Sorted', 'medium', 'leetcode', 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', 15, null),

  -- More Strings
  ('strings', 'Longest Common Prefix', 'easy', 'leetcode', 'https://leetcode.com/problems/longest-common-prefix/', 11, null),
  ('strings', 'Implement strStr()', 'easy', 'leetcode', 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', 12, null),
  ('strings', 'Reverse Words in a String', 'medium', 'leetcode', 'https://leetcode.com/problems/reverse-words-in-a-string/', 13, null),
  ('strings', 'Zigzag Conversion', 'medium', 'leetcode', 'https://leetcode.com/problems/zigzag-conversion/', 14, null),

  -- More Binary Search
  ('binary-search', 'Sqrt(x)', 'easy', 'leetcode', 'https://leetcode.com/problems/sqrtx/', 11, null),
  ('binary-search', 'Find K Closest Elements', 'medium', 'leetcode', 'https://leetcode.com/problems/find-k-closest-elements/', 12, null),
  ('binary-search', 'Aggressive Cows', 'hard', 'gfg', 'https://www.geeksforgeeks.org/problems/aggressive-cows/1', 13, null),

  -- More Recursion
  ('recursion', 'Word Search', 'medium', 'leetcode', 'https://leetcode.com/problems/word-search/', 11, null),
  ('recursion', 'Palindrome Partitioning', 'medium', 'leetcode', 'https://leetcode.com/problems/palindrome-partitioning/', 12, null),
  ('recursion', 'Sudoku Solver', 'hard', 'leetcode', 'https://leetcode.com/problems/sudoku-solver/', 13, null),

  -- More Sliding Window
  ('sliding-window', 'Contains Duplicate II', 'easy', 'leetcode', 'https://leetcode.com/problems/contains-duplicate-ii/', 11, null),
  ('sliding-window', 'Count Number of Nice Subarrays', 'medium', 'leetcode', 'https://leetcode.com/problems/count-number-of-nice-subarrays/', 12, null),

  -- More Graphs
  ('graphs', 'Flood Fill', 'easy', 'leetcode', 'https://leetcode.com/problems/flood-fill/', 11, null),
  ('graphs', 'Surrounded Regions', 'medium', 'leetcode', 'https://leetcode.com/problems/surrounded-regions/', 12, null),
  ('graphs', 'Cheapest Flights Within K Stops', 'medium', 'leetcode', 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', 13, null),

  -- More Dynamic Programming
  ('dynamic-programming', 'Maximum Product Subarray', 'medium', 'leetcode', 'https://leetcode.com/problems/maximum-product-subarray/', 11, null),
  ('dynamic-programming', 'Partition Equal Subset Sum', 'medium', 'leetcode', 'https://leetcode.com/problems/partition-equal-subset-sum/', 12, null),
  ('dynamic-programming', 'Longest Palindromic Subsequence', 'medium', 'leetcode', 'https://leetcode.com/problems/longest-palindromic-subsequence/', 13, null)
) as p(concept_slug, name, difficulty, source, external_url, sort_order, subtopic)
  on p.concept_slug = c.slug
where not exists (
  select 1 from public.problems existing
  where existing.concept_id = c.id and existing.name = p.name
);
