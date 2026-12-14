const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  team: "M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21a8 7 0 0 1 16 0M18 4a4 4 0 0 1 0 8m2 3q3 2 3 5",
  edit: "M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z",
  play: "M6 4v16l13-8Z",
  gear: "M9 3l.5-2h5l.5 2 3 2 2-1 2 4-2 2v4l2 2-2 4-2-1-3 2-.5 2h-5L9 21l-3-2-2 1-2-4 2-2v-4L2 8l2-4 2 1ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  download: "M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  plus: "M5 12h14M12 5v14",
  rise: "m2 18 7-7 4 4 9-10M14 5h8v8",
  home: "M3 10l9-7 9 7v11h-6v-7H9v7H3Z",
  target: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1 1V4l3-3v3h3l-3 3Z",
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  strategy: "M12 21a9 9 0 1 1 9-9 9 9 0 0 1-9 9ZM8 16l2.5-5.5L16 8l-2.5 5.5Z",
  execution: "m12 2-9 12h8l-1 8 11-13h-9z",
  decisions: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5",
  database: "M4 6a8 3.5 0 1 0 16 0A8 3.5 0 1 0 4 6ZM4 6v12c0 4.6 16 4.6 16 0V6M4 12c0 4.6 16 4.6 16 0",
  reset: "M3 10a9 9 0 1 1 1 7M3 4v6h6",
  angle: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  diagonal: "M5 19 19 5M6 5h13v13",
  left: "M21 12H4m7-7-7 7 7 7",
  star: "m12 2 2.95 6.34L22 9.2l-5.2 4.92L18.12 21 12 17.6 5.88 21l1.32-6.88L2 9.2l7.05-.86Z",
  fork: "M12 21v-6a5 5 0 0 1 1.5-3.5L20 5M14 5h6v6M12 15a5 5 0 0 0-1.5-3.5L4 5m0 6V5h6",
  business: "M3 21V11h4v10H3Zm7 0V7h4v14h-4Zm7 0V3h4v18h-4Z",
  product: "m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5",
  delivery: "M4 5h11v4H4zM8 13h12v4H8zM4 19v2m16-2v2M4 3v2m16-2v2",
  shield: "M12 2c3 2 6 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5c3 0 6-1 9-3Zm-4 9 3 3 5-5",
  human: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9ZM4 21a8 6 0 0 1 16 0",
  ai: "M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6m-2 13v4m-2-2h4",
  pass: "m5 12 4 4L19 6",
  hold: "M8 6v12m8-12v12",
  block: "M6 6l12 12M6 18 18 6",
  learn: "M7 17a8 8 0 1 1 11-1l-1 1H7Zm2 4h6",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  flask: "M9 3h6m-5 0v7L4 19q-.7 2 1.6 2h12.8q2.3 0 1.6-2l-6-9V3M8 14h8",
  camera: "M3 7h5l2-3h4l2 3h5v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 1 0 0 8Z",
  signal: "M2 12h5l3-8 4 16 3-8h5",
  map: "m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16",
  build: "m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  book: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15",
};

export function Icon({ name, size = 20, ...props }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}

export function Logo() {
  return (
    <svg aria-hidden="true" width="35" height="36" viewBox="0 0 36 36">
      <path fill="#641432" d="M2 13Q2 11 4 12L16 19V34L4 27Q2 26 2 24Z" />
      <path fill="#9e2850" d="M19 19 34 10V23Q34 26 32 27L19 34Z" />
      <path fill="#FF4A23" d="M3 8 15 1Q17 0 19 1L32 8 17.5 16.5Z" />
    </svg>
  );
}
