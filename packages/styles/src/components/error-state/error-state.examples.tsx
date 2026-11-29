import { useState } from "react";
import { ErrorState } from "./error-state.tsx";

export function WithRetry() {
  const [attempts, setAttempts] = useState(0);
  return (
    <ErrorState
      description="We could not load your invoices. Check your connection and try again."
      onRetry={() => setAttempts((count) => count + 1)}
    >
      {attempts > 0 ? <p>Retried {attempts} time(s).</p> : null}
    </ErrorState>
  );
}

export function Retrying() {
  return (
    <ErrorState
      title="Could not load comments"
      description="The server took too long to respond."
      onRetry={() => {}}
      retrying
    />
  );
}

export function WithDetail() {
  return (
    <ErrorState
      title="Report failed to generate"
      description="Something went wrong on our side. If this keeps happening, contact support and quote the request id."
      onRetry={() => {}}
      detail="500 Internal Server Error. Request id: req_8f3a21c9"
    />
  );
}

export function WithoutRetry() {
  return (
    <ErrorState
      headingLevel={2}
      title="You do not have access"
      description="Ask a workspace admin to give you access to this project."
    />
  );
}
