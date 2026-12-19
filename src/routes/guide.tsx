import { createFileRoute } from "@tanstack/react-router";
import handbook from "@/lib/bg/handbook.json";

export const Route = createFileRoute("/guide")({ component: GuidePage });

function GuidePage() {
  return (
    <div className="space-y-4">
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-teal uppercase">Ceigall Infra · India</p>
        <h1 className="font-display text-2xl">{handbook.title}</h1>
        <p className="mt-1 text-sm text-muted">{handbook.subtitle}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[240px_1fr]">
        <nav className="panel h-fit p-3 text-sm lg:sticky lg:top-24">
          <div className="mb-2 text-xs font-medium text-muted">On this page</div>
          <ul className="space-y-1">
            {handbook.sections.map((section) => (
              <li key={section.id}>
                <a className="block rounded-lg px-2 py-1 hover:bg-paper" href={`#${section.id}`}>{section.heading}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3">
          {handbook.sections.map((section) => (
            <section key={section.id} id={section.id} className="panel scroll-mt-24 p-4">
              <h2 className="font-display text-xl">{section.heading}</h2>
              <div className="mt-2 space-y-2 text-sm leading-relaxed">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
