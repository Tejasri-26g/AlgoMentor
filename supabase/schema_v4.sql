-- AlgoMentor schema migration v4.
-- Run AFTER schema.sql, schema_v2a_structure.sql, schema_v2b_seed.sql, and
-- your schema_v3.sql.
--
-- Every URL below was individually checked via web search before being
-- included -- topics where no real, working CodeChef/Codeforces page could
-- be confirmed are left NULL rather than guessed.

-- Patterns: CodeChef and Codeforces don't really have a "print a star
-- pattern" category (that's a beginner loop exercise, not a competitive
-- programming problem type), so those stay NULL for this concept rather
-- than pointing somewhere irrelevant. The YouTube link below is a real,
-- confirmed channel (CodeWithHarry, who has dedicated pattern-printing
-- content) deep-linked with a search query -- this always resolves, unlike
-- a guessed individual video URL that can go dead.
update public.concepts set
  resource_url = 'https://www.youtube.com/c/CodeWithHarry/search?query=pattern%20printing',
  codeforces_url = null,
  codechef_url = null
where slug = 'patterns';

-- Arrays: CodeChef has a dedicated, confirmed Arrays practice page (23 curated problems).
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=implementation',
  codechef_url = 'https://www.codechef.com/practice/arrays'
where slug = 'arrays';

-- Strings: confirmed dedicated CodeChef Strings practice page.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=strings',
  codechef_url = 'https://www.codechef.com/practice/strings'
where slug = 'strings';

-- Binary Search: confirmed dedicated CodeChef Binary Search practice page.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=binary%20search',
  codechef_url = 'https://www.codechef.com/practice/binary-search'
where slug = 'binary-search';

-- Recursion: no dedicated non-legacy CodeChef practice page found, but their
-- "Learn Recursion" course (confirmed live) bundles explanation + practice
-- problems together, which is arguably a better fit anyway.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=divide%20and%20conquer',
  codechef_url = 'https://www.codechef.com/learn/course/recursion'
where slug = 'recursion';

-- Sliding Window: CodeChef's page is literally titled "Two Pointers and
-- Sliding Window Technique" -- exact match, confirmed live.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=two%20pointers',
  codechef_url = 'https://www.codechef.com/practice/two-pointers'
where slug = 'sliding-window';

-- Trees: CodeChef's "Learn Trees and Binary trees" course explicitly covers
-- both Binary Trees and Binary Search Trees as subsections -- matches the
-- subtopic split in the problems table. Confirmed live.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=trees',
  codechef_url = 'https://www.codechef.com/learn/course/trees'
where slug = 'trees';

-- Graphs: confirmed dedicated CodeChef Graphs course.
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=graphs',
  codechef_url = 'https://www.codechef.com/learn/course/graphs'
where slug = 'graphs';

-- Dynamic Programming: confirmed dedicated CodeChef DP practice page (already set in v3).
update public.concepts set
  codeforces_url = 'https://codeforces.com/problemset?tags=dp',
  codechef_url = 'https://www.codechef.com/practice/dynamic-programming'
where slug = 'dynamic-programming';
