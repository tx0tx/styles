import { SkipLink } from "./skip-link.tsx";

export function Basic() {
  return (
    <div>
      <SkipLink targetId="skip-link-basic-main" />
      <header>Acme Analytics</header>
      <main id="skip-link-basic-main" tabIndex={-1}>
        <p>Press Tab once to reveal the skip link above the page.</p>
      </main>
    </div>
  );
}

export function CustomLabel() {
  return (
    <div>
      <SkipLink targetId="skip-link-label-content">Aller au contenu principal</SkipLink>
      <main id="skip-link-label-content" tabIndex={-1}>
        <p>Les utilisateurs au clavier peuvent éviter la navigation répétée.</p>
      </main>
    </div>
  );
}
