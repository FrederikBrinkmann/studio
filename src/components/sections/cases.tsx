import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { caseStudies } from '@/lib/data';
import { ArrowUpRight } from 'lucide-react';

// Linked projects share the top row(s): two side by side, or three per row
// once there are three or more, so the grid never leaves a gap.
const linkedSpan =
  caseStudies.filter((study) => study.url).length >= 3 ? 'lg:col-span-2' : 'lg:col-span-3';

export default function Cases() {
  return (
    <section id="cases" className="section-padding bg-card">
      <div className="container-max">
        <h2 className="mb-4 text-center text-3xl font-bold tracking-tight md:text-4xl">
          Portfolio &amp; Use Cases
        </h2>
        <p className="mb-12 text-center text-lg text-muted-foreground">
          Ein Einblick in unsere Arbeit: von konkreten Anwendungen bis zur
          Prozessoptimierung und KI-Implementierung.
        </p>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6">
          {caseStudies.map((study) => (
            <Card
              key={study.title}
              className={`flex flex-col bg-background/50 transition-transform duration-300 hover:-translate-y-2 ${study.url ? linkedSpan : 'lg:col-span-2'}`}
            >
              <CardHeader>
                {study.status && (
                  <p className="mb-2 text-sm font-medium text-primary">{study.status}</p>
                )}
                <CardTitle>{study.title}</CardTitle>
                <CardDescription>{study.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col items-start">
                <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
                  {study.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {study.url && (
                  <a
                    href={study.url}
                    className="mt-6 inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {study.linkLabel}
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
