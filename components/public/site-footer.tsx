import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/public/social-icons";
import type { Category } from "@/lib/categories";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
  { label: "How It Works", href: "/#how-it-works" },
];

const socialLinks = [
  { label: "X (Twitter)", href: "https://x.com", icon: XIcon },
  { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://linkedin.com", icon: LinkedInIcon },
];

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="relative overflow-hidden bg-emerald-950 text-emerald-50">
      <div className="bg-grid-soft pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full bg-lime-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-sm">
            <Brand tone="light" />
            <p className="mt-5 text-sm leading-relaxed text-emerald-100/70">
              EcoSync makes waste collection simple, transparent and
              accountable — connecting households and businesses with verified
              operators from pickup to recycling.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-100/80 transition-colors hover:bg-lime-400 hover:text-emerald-950"
                >
                  <social.icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-lime-300 uppercase">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-emerald-100/70 transition-colors hover:text-lime-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-lime-300 uppercase">
              Categories
            </h2>
            {categories.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/waste-categories#${category.slug}`}
                      className="text-sm text-emerald-100/70 transition-colors hover:text-lime-300"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-emerald-100/60">
                Categories are loading soon.
              </p>
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-lime-300 uppercase">
              Get in Touch
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm text-emerald-100/70">
              <li>
                <a
                  href="mailto:support@ecosync.com"
                  className="flex items-start gap-3 transition-colors hover:text-lime-300"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-lime-300" />
                  support@ecosync.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+15551234567"
                  className="flex items-start gap-3 transition-colors hover:text-lime-300"
                >
                  <Phone className="mt-0.5 size-4 shrink-0 text-lime-300" />
                  +1 (555) 123-4567
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-lime-300" />
                <span>
                  EcoSync Operations Hub
                  <br />
                  Serving homes and businesses citywide
                </span>
              </li>
            </ul>
            <Link
              href="/register"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lime-300 transition-colors hover:text-lime-200"
            >
              Schedule your first pickup
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-emerald-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EcoSync. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/privacy"
              className="transition-colors hover:text-lime-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-lime-300"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
