export default function CategoryGlyph({ slug }) {
  const paths = {
    audio: 'M4 13a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1M4 13v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H6',
    wearables: 'M9 3h6l1 4H8l1-4Zm-1 14h8l-1 4H9l-1-4Zm-2-8a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9Z',
    computing: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8H4V6Zm-2 10h20l-1.5 2.5a1 1 0 0 1-.86.5H4.36a1 1 0 0 1-.86-.5L2 16Z',
    gaming: 'M6 9h12a4 4 0 0 1 3.9 4.9l-.7 3.1a2 2 0 0 1-3.4.9L15.6 16H8.4l-2.2 1.9a2 2 0 0 1-3.4-.9l-.7-3.1A4 4 0 0 1 6 9Zm2 2v3m-1.5-1.5h3m5.5-.5h.01M17 13h.01',
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-gutter-xl h-gutter-xl opacity-80"
    >
      <path d={paths[slug] ?? paths.audio} />
    </svg>
  );
}
