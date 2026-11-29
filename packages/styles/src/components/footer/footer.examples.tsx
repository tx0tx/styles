import { Link } from "../link/link.tsx";
import { Footer, FooterBottom, FooterColumn } from "./footer.tsx";

export function Basic() {
  return (
    <Footer brand={<strong>Acme Analytics</strong>}>
      <FooterColumn title="Product">
        <Link href="/features" underline="hover" tone="neutral">
          Features
        </Link>
        <Link href="/pricing" underline="hover" tone="neutral">
          Pricing
        </Link>
        <Link href="/changelog" underline="hover" tone="neutral">
          Changelog
        </Link>
      </FooterColumn>
      <FooterColumn title="Company">
        <Link href="/about" underline="hover" tone="neutral">
          About
        </Link>
        <Link href="/careers" underline="hover" tone="neutral">
          Careers
        </Link>
      </FooterColumn>
      <FooterBottom>
        <span>© 2026 Acme Analytics, Inc.</span>
      </FooterBottom>
    </Footer>
  );
}

export function WithLegalRow() {
  return (
    <Footer
      brand={
        <>
          <strong>Northwind Bank</strong>
          <p style={{ margin: 0 }}>Banking that keeps your money moving.</p>
        </>
      }
    >
      <FooterColumn title="Accounts" headingLevel={3}>
        <Link href="/checking" underline="hover" tone="neutral">
          Checking
        </Link>
        <Link href="/savings" underline="hover" tone="neutral">
          Savings
        </Link>
      </FooterColumn>
      <FooterColumn title="Support" headingLevel={3}>
        <Link href="/help" underline="hover" tone="neutral">
          Help centre
        </Link>
        <Link href="/contact" underline="hover" tone="neutral">
          Contact us
        </Link>
        <Link href="https://status.example.com" underline="hover" tone="neutral" external>
          System status
        </Link>
      </FooterColumn>
      <FooterBottom>
        <span>© 2026 Northwind Bank. Member FDIC.</span>
        <span style={{ display: "flex", gap: "1rem" }}>
          <Link href="/privacy" underline="hover" tone="neutral">
            Privacy
          </Link>
          <Link href="/terms" underline="hover" tone="neutral">
            Terms
          </Link>
        </span>
      </FooterBottom>
    </Footer>
  );
}

export function BrandOnly() {
  return (
    <Footer brand={<strong>Quiet Studio</strong>}>
      <FooterBottom>
        <span>© 2026 Quiet Studio</span>
        <Link href="mailto:hello@quiet.example" underline="hover" tone="neutral">
          hello@quiet.example
        </Link>
      </FooterBottom>
    </Footer>
  );
}
