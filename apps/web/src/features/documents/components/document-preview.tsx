import { useMemo } from "react";
import type { ComponentPropsWithoutRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { buildDocumentProjection, parseDocument } from "@workspace-md/markdown-core";

type DocumentPreviewProps = {
  contentMd: string;
};

type PreviewMetaItem = {
  label: string;
  value: string;
};

function getPreviewMetaItems(contentMd: string): {
  body: string;
  metaItems: PreviewMetaItem[];
  links: Array<{ label: string; rawTarget: string }>;
} {
  const parsed = parseDocument(contentMd);
  const projection = buildDocumentProjection(parsed.frontmatter);
  const metaItems: PreviewMetaItem[] = [
    { label: "tipo", value: projection.type },
    ...(projection.status ? [{ label: "status", value: projection.status }] : []),
    ...(projection.assignee ? [{ label: "responsável", value: projection.assignee }] : []),
    ...(projection.start ? [{ label: "início", value: projection.start }] : []),
    ...(projection.due ? [{ label: "entrega", value: projection.due }] : []),
    ...projection.tags.map((tag) => ({ label: "tag", value: tag })),
  ];

  return {
    body: parsed.content,
    metaItems,
    links: parsed.links.map((link) => ({
      label: link.displayText ?? link.rawTarget,
      rawTarget: link.rawTarget,
    })),
  };
}

function InlineCode(props: ComponentPropsWithoutRef<"code">) {
  return (
    <code
      {...props}
      className="rounded-md bg-gray-900 px-1.5 py-0.5 font-mono text-[0.85em] text-gray-300"
    />
  );
}

export const DocumentPreview = React.memo(function DocumentPreview({ contentMd }: DocumentPreviewProps) {
  const { body, metaItems, links } = useMemo(() => getPreviewMetaItems(contentMd), [contentMd]);
  const hasBody = body.trim().length > 0;

  return (
    <section className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
      <div className="border-b border-gray-800 px-4 py-3">
        <div className="text-[11px] uppercase tracking-widest text-gray-600">preview</div>
      </div>

      {metaItems.length > 0 || links.length > 0 ? (
        <div className="space-y-2 border-b border-gray-800 bg-gray-900/30 px-4 py-3">
          {metaItems.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {metaItems.map((item) => (
                <span
                  key={`${item.label}:${item.value}`}
                  className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400"
                >
                  <span className="mr-1 text-gray-600">{item.label}</span>
                  <span className="text-gray-300">{item.value}</span>
                </span>
              ))}
            </div>
          ) : null}

          {links.length > 0 ? (
            <div>
              <div className="text-[11px] uppercase tracking-widest text-gray-600">links</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {links.map((link) => (
                  <span
                    key={`${link.rawTarget}:${link.label}`}
                    className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400"
                  >
                    {link.label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="min-h-[320px] p-4">
        {hasBody ? (
          <article className="text-sm leading-7 text-gray-300">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: (props) => <h1 {...props} className="mb-4 text-2xl font-semibold text-gray-100" />,
                h2: (props) => <h2 {...props} className="mb-3 mt-8 text-xl font-semibold text-gray-100" />,
                h3: (props) => <h3 {...props} className="mb-3 mt-6 text-lg font-semibold text-gray-100" />,
                p: (props) => <p {...props} className="mb-3 text-sm leading-6 text-gray-300" />,
                ul: (props) => <ul {...props} className="mb-3 list-disc space-y-1.5 pl-5" />,
                ol: (props) => <ol {...props} className="mb-3 list-decimal space-y-1.5 pl-5" />,
                li: (props) => <li {...props} className="text-sm leading-6 text-gray-300" />,
                blockquote: (props) => (
                  <blockquote
                    {...props}
                    className="mb-3 border-l-2 border-gray-700 pl-4 italic text-gray-400"
                  />
                ),
                a: (props) => <a {...props} className="text-gray-400 underline underline-offset-4" />,
                hr: (props) => <hr {...props} className="my-6 border-gray-800" />,
                table: (props) => <table {...props} className="mb-4 w-full border-collapse text-left" />,
                thead: (props) => <thead {...props} className="bg-gray-900/70" />,
                th: (props) => <th {...props} className="border border-gray-800 px-3 py-2 text-xs uppercase tracking-wide text-gray-500" />,
                td: (props) => <td {...props} className="border border-gray-800 px-3 py-2 align-top text-sm" />,
                pre: (props) => (
                  <pre
                    {...props}
                    className="mb-3 overflow-x-auto rounded-lg border border-gray-800 bg-gray-950 p-4"
                  />
                ),
                code: ({ className, children, ...props }) => {
                  const isBlock = (className ?? "").length > 0 || String(children).includes("\n");

                  if (isBlock) {
                    return (
                      <code
                        {...props}
                        className={`${className ?? ""} font-mono text-xs text-gray-300`}
                      >
                        {children}
                      </code>
                    );
                  }

                  return <InlineCode {...props}>{children}</InlineCode>;
                },
              }}
            >
              {body}
            </ReactMarkdown>
          </article>
        ) : (
          <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-gray-800 px-4 text-center text-sm text-gray-600">
            Nada para pré-visualizar ainda.
          </div>
        )}
      </div>
    </section>
  );
});
