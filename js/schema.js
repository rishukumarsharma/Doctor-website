/* ==========================================================================
   STRUCTURED DATA (JSON-LD)
   Builds schema.org markup from SITE_DATA and the current page's
   `data-page` attribute on <body>. Keeps structured data in sync with the
   same single source of truth used for on-page content — edit data.js,
   not this file, to change names, contact details, services or FAQs.
   ========================================================================== */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const SITE_URL = "https://nourishandtone.com";
  const BUSINESS_ID = SITE_URL + "/#business";
  const page = document.body.dataset.page;

  function inject(schema) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({ "@context": "https://schema.org", ...schema });
    document.head.appendChild(script);
  }

  function absolute(path) {
    return SITE_URL + "/" + String(path).replace(/^\/+/, "");
  }

  // Core business entity — included on every page so each one is a valid,
  // self-contained document for crawlers that fetch it directly.
const NAME_VARIANTS = [
    "Nourish and Tone", "Nourish & Tone", "Nourishandtone", "Nourish n Tone", "Nourish N Tone",
    "Nourishntone", "Nourish Tone", "NourishTone", "Nourish and Tone clinic", "Nourish and Tone Bangalore",
    "Nourish and Tone Dr Amulya", "Nourisha tone", "Nourish an tone", "Nurish and Tone", "Nourrish and Tone",
    "Nourish and Toan", "Nurish n Tone", "Nourish andtone", "nourishandtone.com",
    "Dr Amulya", "Dr. Amulya S M", "Dr Amulya SM", "Dr Amulya S.M.", "Dr Amoolya", "Dr Amulya Nourish and Tone",
  ];

  const SOCIALS = [
    "https://www.instagram.com/nourishand_tone/",
    "https://www.facebook.com/people/Nourishandtone-Nourishandtone/pfbid0TXY39F8ziTNoXzQcJfU3oSUTf6sqh8DSZnLoY71QDe2tgUaVwjquBmnXGHzeCdPDl/",
  ];

  inject({
    "@type": ["MedicalBusiness", "MedicalClinic", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: "Nourish & Tone — " + DATA.doctor.name,
    alternateName: NAME_VARIANTS.concat(DATA.doctor.name),
    description:
      "Body slimming, weight loss management and facial aesthetics consultations with " +
      DATA.doctor.name + " — online and in-clinic. " + DATA.doctor.philosophy,
    url: SITE_URL + "/",
    telephone: DATA.contact.phone,
    email: DATA.contact.email,
    image: absolute(DATA.doctor.image),
    logo: absolute("assets/brand/apple-touch-icon.png"),
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    areaServed: { "@type": "Country", name: "India" },
    medicalSpecialty: ["Dermatology", "PlasticSurgery", "DietNutrition"],
    knowsAbout: [
      "Body slimming", "Weight loss", "Weight management", "Fat loss",
      "Facial aesthetics", "Skin rejuvenation", "Anti-aging treatment", "Nutrition counselling",
    ],
    keywords:
      "Nourish and Tone, Nourishandtone, Nourish n Tone, Nurish and Tone, Dr Amulya, body slimming, weight loss clinic, weight management, facial aesthetics, skin treatment, online doctor consultation, Dr. Amulya S M, Nourish and Tone",
    openingHours: DATA.contact.openingHoursSchema,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: DATA.contact.phone,
      email: DATA.contact.email,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi", "Kannada"],
    },
    potentialAction: {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: SITE_URL + "/book-consultation/", actionPlatform: "https://schema.org/DesktopWebPlatform" },
      result: { "@type": "Reservation", name: "Book a consultation" },
    },
    sameAs: SOCIALS,
    availableService: DATA.specializations.map((s) => ({
      "@type": "MedicalProcedure",
      "@id": absolute(s.href) + "#service",
      name: s.title,
      url: absolute(s.href),
    })),
  });

  // Site identity — helps Google show the brand name for the domain in results.
  inject({
    "@type": "WebSite",
    "@id": SITE_URL + "/#website",
    url: SITE_URL + "/",
    name: "Nourish & Tone",
    alternateName: NAME_VARIANTS,
    inLanguage: "en-IN",
    publisher: { "@id": BUSINESS_ID },
  });

  // Breadcrumbs for every inner page (rich result in search listings).
  if (page && page !== "home") {
    const title = (document.title || "").split(/\s[—|–-]\s/)[0].trim() || page;
    let path = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "/");
    if (!path.endsWith("/")) path += "/";
    inject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
        { "@type": "ListItem", position: 2, name: title, item: SITE_URL + path },
      ],
    });
  }

  if (page === "faq" && Array.isArray(DATA.faqs)) {
    inject({
      "@type": "FAQPage",
      mainEntity: DATA.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  if (page === "about") {
    inject({
      "@type": "Person",
      name: DATA.doctor.name,
      jobTitle: DATA.doctor.title,
      description: DATA.doctor.philosophy,
      image: absolute(DATA.doctor.image),
      worksFor: { "@id": BUSINESS_ID },
    });
  }

  const specialization = DATA.specializations.find((s) => s.id === page);
  if (specialization) {
    inject({
      "@type": "Service",
      "@id": absolute(specialization.href) + "#service",
      name: specialization.title,
      description: specialization.description,
      url: absolute(specialization.href),
      provider: { "@id": BUSINESS_ID },
    });
  }
})();
