type SimpleMarkdownProps = {
  content: string;
};

export default function SimpleMarkdown({ content }: SimpleMarkdownProps) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed text-foreground">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) return null;

        if (line.startsWith("# ")) {
          return (
            <h3 key={index} className="text-base font-semibold text-foreground">
              {line.slice(2)}
            </h3>
          );
        }

        if (line.startsWith("## ")) {
          return (
            <h4 key={index} className="mt-2 text-sm font-semibold text-foreground">
              {line.slice(3)}
            </h4>
          );
        }

        if (line.startsWith("- ")) {
          return (
            <p key={index} className="pl-3 text-muted">
              • {line.slice(2)}
            </p>
          );
        }

        return (
          <p key={index} className="text-muted">
            {line}
          </p>
        );
      })}
    </div>
  );
}
