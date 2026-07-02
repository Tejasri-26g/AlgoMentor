"use client";

import { useState } from "react";
import { MessageCircleQuestion } from "lucide-react";
import { markProblemStatus } from "./actions";
import { ExplainButton } from "./ExplainButton";

interface Problem {
  id: string;
  name: string;
  difficulty: string;
  source: string;
  external_url: string;
  sort_order: number;
  subtopic: string | null;
}

interface Group {
  subtopic: string | null;
  items: Problem[];
}

const DIFFICULTY_PILL: Record<string, string> = {
  easy: "bg-moss/10 text-moss",
  medium: "bg-gold/15 text-ink",
  hard: "bg-rust/10 text-rust",
};

const SOURCE_LABEL: Record<string, string> = {
  leetcode: "LeetCode",
  gfg: "GFG",
  codeforces: "Codeforces",
  codechef: "CodeChef",
};

const STATUS_PILL: Record<string, string> = {
  solved: "bg-moss/10 text-moss",
  failed: "bg-rust/10 text-rust",
  attempted: "bg-gold/15 text-ink",
};

export function ProblemList({
  groups,
  conceptId,
  conceptSlug,
  conceptName,
  latestStatusByProblem,
}: {
  groups: Group[];
  conceptId: string;
  conceptSlug: string;
  conceptName: string;
  latestStatusByProblem: Record<string, string>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <>
      {groups.map((group) => (
        <div key={group.subtopic ?? "__all__"} className="mt-5 first:mt-0">
          {group.subtopic && (
            <h3 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-moss">
              {group.subtopic}
            </h3>
          )}
          <div className="flex flex-col gap-2.5">
            {group.items.map((p) => {
              const lastStatus = latestStatusByProblem[p.id];
              const isSelected = selectedId === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`cursor-pointer rounded-xl border bg-white px-4 py-3.5 transition ${
                    isSelected
                      ? "border-ink shadow-md ring-1 ring-ink/5"
                      : "border-line hover:border-ink/30 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      
                        <a href={p.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                      >
                        {p.name}
                      </a>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide ${DIFFICULTY_PILL[p.difficulty]}`}
                        >
                          {p.difficulty}
                        </span>
                        <span className="font-mono text-[10px] text-fog">
                          {SOURCE_LABEL[p.source] ?? p.source}
                        </span>
                        {lastStatus && (
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${STATUS_PILL[lastStatus] ?? ""}`}
                          >
                            last: {lastStatus}
                          </span>
                        )}
                      </div>
                    </div>

                    <form
                      action={markProblemStatus}
                      onClick={(e) => e.stopPropagation()}
                      className="flex shrink-0 gap-1.5"
                    >
                      <input type="hidden" name="problem_id" value={p.id} />
                      <input type="hidden" name="concept_id" value={conceptId} />
                      <input type="hidden" name="concept_slug" value={conceptSlug} />
                      <input type="hidden" name="problem_name" value={p.name} />
                      <input type="hidden" name="difficulty" value={p.difficulty} />
                      <button
                        type="submit"
                        name="status"
                        value="solved"
                        className="rounded-full border border-moss/40 px-3 py-1 font-mono text-xs text-moss transition hover:bg-moss hover:text-paper"
                      >
                        Solved
                      </button>
                      <button
                        type="submit"
                        name="status"
                        value="failed"
                        className="rounded-full border border-line px-3 py-1 font-mono text-xs text-fog transition hover:border-rust hover:bg-rust hover:text-paper"
                      >
                        Failed
                      </button>
                    </form>
                  </div>

                  {isSelected ? (
                    <div className="mt-3 border-t border-line pt-3" onClick={(e) => e.stopPropagation()}>
                      <ExplainButton
                        conceptId={conceptId}
                        conceptName={conceptName}
                        problemName={p.name}
                      />
                    </div>
                  ) : (
                    <p className="mt-2 flex items-center gap-1 font-mono text-[10px] text-fog/70">
                      <MessageCircleQuestion size={11} />
                      Click to focus and get hints
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}