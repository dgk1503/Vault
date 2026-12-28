import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { SmoothScroll } from "../components/museum/SmoothScroll";
import { Cursor } from "../components/museum/Cursor";
import { Loader } from "../components/museum/Loader";
import { Atmosphere } from "../components/museum/Atmosphere";
import { Nav } from "../components/museum/Nav";
import { Hero } from "../components/museum/Hero";
import { Marquee } from "../components/museum/Marquee";
import { Fragmentation } from "../components/museum/Fragmentation";
import { Exhibit } from "../components/museum/Exhibit";
import { Visit } from "../components/museum/Visit";

const TITLE = "Vault · Digital Museum";
const DESC =
  "Three halls, one continuous descent. A scroll-driven digital exhibition of singular artifacts, built as a cinematic motion experience.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "icon", type: "image/png", href: "/favicon.png" }],
  }),
  component: Index,
});

function Index() {
  const [revealed, setRevealed] = useState(false);
  const [ready, setReady] = useState(false);
  const onReveal = useCallback(() => setRevealed(true), []);
  const onDone = useCallback(() => setReady(true), []);

  return (
    <SmoothScroll>
      <Loader onReveal={onReveal} onDone={onDone} />
      <Cursor />
      <Atmosphere />
      <Nav ready={revealed} />
      <main className={`relative z-10 ${ready ? "" : "select-none"}`}>
        <Hero ready={revealed} />
        <Marquee />
        <Exhibit
          id="hall-i"
          index="Exhibit 01 · Hall I"
          roman="I"
          accession="ARC // 001"
          title="The still"
          accent="centerpiece"
          body="Cast from a single continuous surface, the centerpiece holds no fixed shape. It drifts by fractions of a degree, slow enough that the eye reads it as stillness."
          meta={[
            { label: "Origin", value: "Unattributed" },
            { label: "Material", value: "Light, glass, time" },
            { label: "Acquired", value: "2026" },
          ]}
          variant="centerpiece"
        />
        <Fragmentation />
        <Exhibit
          id="hall-iii"
          index="Exhibit 03 · Hall III"
          roman="III"
          accession="ARC // 003"
          title="After the"
          accent="dispersal"
          body="What remains once an object has been taken apart and returned. The final hall is deliberately quiet: no motion but your own descent through it."
          meta={[
            { label: "Fragments", value: "100" },
            { label: "Duration", value: "As long as you scroll" },
            { label: "Edition", value: "1 of 1" },
          ]}
          align="right"
          variant="dispersal"
        />
        <Marquee reverse subtle />
        <Visit />
      </main>
    </SmoothScroll>
  );
}
