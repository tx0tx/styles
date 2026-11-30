import { Button } from "@jplimack/styles";
import type { Brand } from "@jplimack/styles/brand";
import { type ComponentType, useEffect, useState } from "react";
import { ErrorBoundary } from "../../ui.tsx";
import { BRAND_ROUTES } from "../brand-routes.ts";

interface LoadedPage {
  path: string;
  label: string;
  Page: ComponentType<{ brand: Brand }>;
}

/** Every brand-book page on one screen, for printing or saving as PDF. */
export function BrandPrintPage({ brand }: { brand: Brand }) {
  const [pages, setPages] = useState<LoadedPage[]>();
  useEffect(() => {
    let live = true;
    void Promise.all(
      BRAND_ROUTES.map(async (route) => ({
        path: route.path,
        label: route.label,
        Page: await route.load(),
      })),
    ).then((loaded) => {
      if (live) setPages(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="g-print-book" data-ready={pages ? "" : undefined}>
      <p className="g-print-hide g-actions">
        Choose "Save as PDF" in the print dialog.{" "}
        <Button size="sm" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </p>
      {pages ? (
        pages.map(({ path, label, Page }) => (
          <section key={path} className="g-print-page" aria-label={label}>
            <ErrorBoundary>
              <Page brand={brand} />
            </ErrorBoundary>
          </section>
        ))
      ) : (
        <p className="g-meta" role="status">
          Loading…
        </p>
      )}
    </div>
  );
}
