import type React from "react";

const imagePattern = /!\[([^\]]*)\]\((\/api\/files\/[^\s)]+)\)/g;

interface ContentRendererProps {
  content: string;
}

export function ContentRenderer({ content }: ContentRendererProps) {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const match of content.matchAll(imagePattern)) {
    const [token, alt, src] = match;
    const index = match.index ?? 0;
    const text = content.slice(lastIndex, index);

    if (text) {
      nodes.push(
        <div key={`text-${lastIndex}`} className="whitespace-pre-wrap leading-7">
          {text}
        </div>
      );
    }

    nodes.push(
      <figure key={`image-${index}`} className="my-6 overflow-hidden rounded-lg border bg-muted/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt || "Content image"} className="h-auto w-full object-contain" />
      </figure>
    );

    lastIndex = index + token.length;
  }

  const tail = content.slice(lastIndex);
  if (tail) {
    nodes.push(
      <div key={`text-${lastIndex}`} className="whitespace-pre-wrap leading-7">
        {tail}
      </div>
    );
  }

  if (nodes.length === 0) {
    return null;
  }

  return <div className="space-y-4">{nodes}</div>;
}
