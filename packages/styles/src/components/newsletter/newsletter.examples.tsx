import { Link } from "../link/link.tsx";
import { Newsletter } from "./newsletter.tsx";

export function PostsToAnAction() {
  return (
    <Newsletter
      title="The Friday changelog"
      description="One short email each week with what shipped, what broke and what we learned."
      action="/api/subscribe"
      privacy={
        <>
          We send one email a week and never share your address. Read our{" "}
          <Link href="#privacy">privacy policy</Link>.
        </>
      }
    />
  );
}

export function WithVisibleLabel() {
  return (
    <Newsletter
      showLabel
      level={3}
      title="Get release notes"
      description="Be the first to know when a new version lands."
      action="/api/subscribe"
      submitLabel="Notify me"
    />
  );
}

export function ShowsAServerError() {
  return (
    <Newsletter
      title="Join the beta"
      action="/api/subscribe"
      status="error"
      error="That address is already on the list."
    />
  );
}

export function ShowsAServerSuccess() {
  return (
    <Newsletter
      title="Join the beta"
      action="/api/subscribe"
      status="success"
      success="You are on the list. Watch for a welcome email."
    />
  );
}

export function CallsOnSubscribe() {
  return (
    <Newsletter
      title="Stay in the loop"
      description="Product news, no more than twice a month."
      onSubscribe={async () => {
        await Promise.resolve();
      }}
    />
  );
}
