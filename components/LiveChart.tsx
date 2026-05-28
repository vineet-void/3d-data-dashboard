"use client";
import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { SeriesPoint } from "@/lib/types";

interface LiveChartProps {
  series: SeriesPoint[];
}

export default function LiveChart({ series }: LiveChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    if (!svg || series.length < 2) return;

    const el = svgRef.current!.parentElement!;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const margin = { top: 20, right: 20, bottom: 30, left: 50 };
    const width  = W - margin.left - margin.right;
    const height = H - margin.top  - margin.bottom;

    svg.attr("width", W).attr("height", H);
    svg.selectAll("*").remove();

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const xDomain = d3.extent(series, d => d.t) as [number, number];
    const yMin = d3.min(series, d => d.v)! * 0.92;
    const yMax = d3.max(series, d => d.v)! * 1.08;

    const x = d3.scaleLinear().domain(xDomain).range([0, width]);
    const y = d3.scaleLinear().domain([yMin, yMax]).range([height, 0]);

    // Defs: gradient
    const defs = svg.append("defs");
    const grad = defs.append("linearGradient")
      .attr("id", "areaGrad")
      .attr("x1", "0").attr("y1", "0").attr("x2", "0").attr("y2", "1");
    grad.append("stop").attr("offset", "0%").attr("stop-color", "#00d4ff").attr("stop-opacity", 0.3);
    grad.append("stop").attr("offset", "100%").attr("stop-color", "#00d4ff").attr("stop-opacity", 0);

    // Grid lines
    g.append("g")
      .attr("class", "grid")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickSize(-width)
          .tickFormat(() => "")
      )
      .call(g2 => g2.select(".domain").remove())
      .call(g2 => g2.selectAll("line")
        .attr("stroke", "#162040")
        .attr("stroke-dasharray", "4,4"));

    // Area
    const area = d3.area<SeriesPoint>()
      .x(d => x(d.t))
      .y0(height)
      .y1(d => y(d.v))
      .curve(d3.curveCatmullRom);

    g.append("path")
      .datum(series)
      .attr("fill", "url(#areaGrad)")
      .attr("d", area);

    // Line
    const line = d3.line<SeriesPoint>()
      .x(d => x(d.t))
      .y(d => y(d.v))
      .curve(d3.curveCatmullRom);

    const path = g.append("path")
      .datum(series)
      .attr("fill", "none")
      .attr("stroke", "#00d4ff")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Animate line draw
    const totalLength = (path.node() as SVGPathElement).getTotalLength();
    path
      .attr("stroke-dasharray", totalLength)
      .attr("stroke-dashoffset", totalLength)
      .transition().duration(800).ease(d3.easeLinear)
      .attr("stroke-dashoffset", 0);

    // Latest dot
    const last = series[series.length - 1];
    g.append("circle")
      .attr("cx", x(last.t))
      .attr("cy", y(last.v))
      .attr("r", 4)
      .attr("fill", "#00d4ff")
      .attr("filter", "drop-shadow(0 0 6px #00d4ff)");

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(
        d3.axisBottom(x)
          .ticks(5)
          .tickFormat(d => {
            const date = new Date(+d);
            return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
          })
      )
      .call(g2 => g2.select(".domain").attr("stroke", "#162040"))
      .call(g2 => g2.selectAll("text")
        .attr("fill", "#4a6080")
        .style("font-family", "'JetBrains Mono', monospace")
        .style("font-size", "9px"))
      .call(g2 => g2.selectAll("line").attr("stroke", "#162040"));

    // Y axis
    g.append("g")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => String(d)))
      .call(g2 => g2.select(".domain").attr("stroke", "#162040"))
      .call(g2 => g2.selectAll("text")
        .attr("fill", "#4a6080")
        .style("font-family", "'JetBrains Mono', monospace")
        .style("font-size", "9px"))
      .call(g2 => g2.selectAll("line").attr("stroke", "#162040"));

  }, [series]);

  return <svg ref={svgRef} style={{ width: "100%", height: "100%" }} />;
}
