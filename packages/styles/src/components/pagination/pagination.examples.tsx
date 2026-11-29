import { useState } from "react";
import { Pagination } from "./pagination.tsx";

export function Basic() {
  const [page, setPage] = useState(6);
  return <Pagination count={20} page={page} onPageChange={setPage} aria-label="Search results" />;
}

export function LinkMode() {
  return (
    <Pagination
      count={8}
      page={2}
      showFirstLast
      getHref={(page) => `/articles?page=${page}`}
      aria-label="Articles"
    />
  );
}

export function Compact() {
  return <Pagination count={12} defaultPage={3} compact aria-label="Invoices" />;
}

export function Translated() {
  return (
    <Pagination
      count={9}
      defaultPage={4}
      aria-label="Pagination des résultats"
      previousLabel="Page précédente"
      nextLabel="Page suivante"
      pageLabel={(page) => `Page ${page}`}
    />
  );
}
