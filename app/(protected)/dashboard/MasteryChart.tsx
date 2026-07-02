"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface ChartDatum {
  name: string;
  score: number;
}

function colorForScore(score: number) {
  if (score >= 70) return "#33513F"; // moss
  if (score >= 35) return "#C79A3B"; // gold
  return "#B5502F"; // rust
}

export function MasteryChart({ data }: { data: ChartDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "#8A8A82" }}
          angle={-20}
          textAnchor="end"
          height={60}
          axisLine={{ stroke: "#DEDACF" }}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "#8A8A82" }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <Tooltip
          cursor={{ fill: "rgba(18,24,27,0.04)" }}
          contentStyle={{
            border: "1px solid #DEDACF",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "monospace",
          }}
          formatter={(value) => [`${value}%`, "Mastery"]}
        />
        <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {data.map((d, i) => (
            <Cell key={i} fill={colorForScore(d.score)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
