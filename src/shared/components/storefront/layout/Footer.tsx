import Link from "next/link";
/* Footer */

export function Footer() {
  return (
    <footer className="bg-brand-dark mt-8 px-4 pt-10 pb-6 text-white md:mt-12 md:px-8 md:pt-16 md:pb-8">
      <div className="container-page">
        <div className="mb-10 grid grid-cols-2 gap-8 md:mb-16 md:grid-cols-4 md:gap-12">
          {/* Col 1: Logo + Company + Social */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="mb-4 block font-serif text-2xl font-bold tracking-tight md:mb-6 md:text-3xl"
            >
              BMJ<span className="text-brand-accent">.</span>
            </Link>
            <p className="mb-4 text-xs leading-relaxed text-white/60 md:mb-6 md:text-sm">
              PT Bumi Mekarsari Jaya
            </p>
            <div className="flex gap-3 md:gap-4">
              <a
                className="hover:bg-brand-accent hover:text-brand-dark flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors"
                href="#"
                aria-label="Facebook"
              >
                <span className="material-icons text-sm md:text-base">facebook</span>
              </a>
              <a
                className="hover:bg-brand-accent hover:text-brand-dark flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors"
                href="#"
                aria-label="Instagram"
              >
                <span className="material-icons text-sm md:text-base">camera_alt</span>
              </a>
              <a
                className="hover:bg-brand-accent hover:text-brand-dark flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors"
                href="#"
                aria-label="Email"
              >
                <span className="material-icons text-sm md:text-base">alternate_email</span>
              </a>
            </div>
          </div>

          {/* Col 2: Explore */}
          <div className="col-span-1">
            <h4 className="text-brand-accent mb-4 text-base font-bold md:mb-6 md:text-lg">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-white/70 md:space-y-3 md:text-sm">
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Rare Plant Collection
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Large Specimen Trees
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Ceramic Pots &amp; Planters
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Care Accessories
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div className="col-span-1">
            <h4 className="text-brand-accent mb-4 text-base font-bold md:mb-6 md:text-lg">
              Company
            </h4>
            <ul className="space-y-2 text-xs text-white/70 md:space-y-3 md:text-sm">
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  About Us
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Our Nursery
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Sustainability
                </a>
              </li>
              <li>
                <a className="transition-colors hover:text-white" href="#">
                  Careers
                </a>
              </li>
              <li>
                <span className="text-2xs mt-1 inline-block rounded border border-white/20 px-2 py-0.5 text-white/50 md:mt-2 md:text-xs">
                  NIB: 0712240010385
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact — full width on mobile 2-col grid */}
          <div className="col-span-2 md:col-span-1">
            <h4 className="text-brand-accent mb-4 text-base font-bold md:mb-6 md:text-lg">
              Contact
            </h4>
            <address className="space-y-2 text-xs text-white/70 not-italic md:space-y-3 md:text-sm">
              <p className="flex items-center gap-2">
                <span className="material-icons text-xs md:text-sm">location_on</span>
                Cipanas, Cianjur, Jawa Barat 43253
              </p>
              <p className="flex items-center gap-2">
                <span className="material-icons text-xs md:text-sm">phone</span>
                081586664516
              </p>
              <p className="flex items-center gap-2">
                <span className="material-icons text-xs md:text-sm">email</span>
                bumimekarsarijaya@gmail.com
              </p>
            </address>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center gap-4 border-t border-white/10 pt-6 md:flex-row md:justify-between md:gap-6 md:pt-8">
          <p className="text-2xs text-white/40 md:text-xs">
            © 2024 PT Bumi Mekarsari Jaya. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 opacity-60 grayscale transition-all duration-500 hover:grayscale-0 md:gap-6">
            <span className="text-2xs rounded border border-white/30 px-2 py-0.5 font-bold tracking-widest text-white/60 uppercase md:py-1 md:text-xs">
              Secure SSL
            </span>
            <span className="text-2xs rounded border border-white/30 px-2 py-0.5 font-bold tracking-widest text-white/60 uppercase md:py-1 md:text-xs">
              Visa
            </span>
            <span className="text-2xs rounded border border-white/30 px-2 py-0.5 font-bold tracking-widest text-white/60 uppercase md:py-1 md:text-xs">
              Mastercard
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
