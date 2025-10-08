"use client";

import Projects from "@/components/InfiniteScroll";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-gray-50 flex flex-col">
      <h1 className="text-center font-bold text-4xl tracking-wide my-8 text-gray-800">Reel Time</h1>
      <Projects />
    </main>
  );
}
