
import Link from "next/link";

const categories = [
  {
    title: "Find a Rental",
    description: "Discover houses, apartments and homes for rent.",
    href: "/rent",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85",
    label: "RENT",
  },
  {
    title: "Buy Property",
    description: "Explore homes and properties available for sale.",
    href: "/buy",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
    label: "BUY",
  },
  {
    title: "Short Stays",
    description: "Find comfortable places for your next getaway.",
    href: "/short-stays",
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
    label: "STAYS",
  },
  {
    title: "Hotels & Venues",
    description: "Discover hotels, event spaces and meeting venues.",
    href: "/hotels-venues",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85",
    label: "HOSPITALITY",
  },
];

const services = [
  {
    title: "Find Professionals",
    description:
      "Connect with trusted property professionals, service providers and experts.",
    href: "/professionals",
    icon: "01",
  },
  {
    title: "Construction & Development",
    description:
      "Explore construction services, development support and building estimates.",
    href: "/construction",
    icon: "02",
  },
  {
    title: "Architectural Plans",
    description:
      "Discover building plans and connect with verified architects.",
    href: "/architectural-plans",
    icon: "03",
  },
  {
    title: "Legal & Land Services",
    description:
      "Access legal document services and land-search assistance.",
    href: "/legal-services",
    icon: "04",
  },
];

export default function HomePage() {
  return (
    <main className="flex-1 bg-white text-slate-900">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#102d43]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=90')",
          }}
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071b2c]/95 via-[#102d43]/80 to-[#102d43]/30" />

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white">
              YOUR PROPERTY JOURNEY STARTS HERE
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Every Property.
              <span className="block text-[#e7bd66]">
                Every Possibility.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200 sm:text-xl">
              Discover homes, find property opportunities, book memorable
              stays and connect with trusted property professionals across
              Kenya.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/rent"
                className="rounded-lg bg-[#087f8c] px-7 py-4 font-semibold text-white shadow-lg transition hover:bg-[#066b76]"
              >
                Explore Properties
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-white/70 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-[#102d43]"
              >
                List Your Property
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-200">
              <span>✓ Rentals & property sales</span>
              <span>✓ Stays & hospitality</span>
              <span>✓ Professional services</span>
            </div>
          </div>

          {/* PROPERTY SEARCH */}
          <div className="rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#087f8c]">
                PROPERTY SEARCH
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#102d43]">
                Find your next place
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Start exploring property opportunities across Kenya.
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-2">
              <Link
                href="/rent"
                className="rounded-lg bg-[#087f8c] px-4 py-3 text-center font-semibold text-white"
              >
                Rent
              </Link>
              <Link
                href="/buy"
                className="rounded-lg bg-slate-100 px-4 py-3 text-center font-semibold text-[#102d43] transition hover:bg-slate-200"
              >
                Buy
              </Link>
            </div>

            <form action="/rent" method="GET" className="space-y-4">
              <div>
                <label
                  htmlFor="location"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Where are you looking?
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  placeholder="County, town or neighbourhood"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#087f8c] focus:ring-2 focus:ring-[#087f8c]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="propertyType"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Property type
                </label>
                <select
                  id="propertyType"
                  name="type"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none focus:border-[#087f8c]"
                >
                  <option value="">All property types</option>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="bedsitter">Bedsitter</option>
                  <option value="townhouse">Townhouse</option>
                  <option value="land">Land</option>
                  <option value="commercial">Commercial property</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="minBudget"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Min. budget (KSh)
                  </label>
                  <input
                    id="minBudget"
                    name="min"
                    type="number"
                    min="0"
                    placeholder="Any"
                    className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-[#087f8c]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="maxBudget"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Max. budget (KSh)
                  </label>
                  <input
                    id="maxBudget"
                    name="max"
                    type="number"
                    min="0"
                    placeholder="Any"
                    className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-[#087f8c]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#087f8c] px-5 py-4 font-bold text-white shadow-md transition hover:bg-[#066b76]"
              >
                Search Properties →
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-400">
              Your next property opportunity could be one search away.
            </p>
          </div>
        </div>
      </section>

      {/* PROPERTY CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">
              EXPLORE THE MARKETPLACE
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#102d43] sm:text-4xl">
              Everything property, in one place.
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Whether you are searching for a home, buying property or
              planning a getaway, start here.
            </p>
          </div>
          <Link
            href="/rent"
            className="font-semibold text-[#087f8c] hover:underline"
          >
            Explore marketplace →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.title}
              href={category.href}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-56 overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url('${category.image}')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold tracking-wide text-[#102d43]">
                  {category.label}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-bold text-[#102d43]">
                  {category.title}
                </h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">
                  {category.description}
                </p>
                <span className="mt-4 inline-block font-semibold text-[#087f8c]">
                  Explore now →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-[#f2f7f8] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#087f8c]">
              MORE THAN A PROPERTY MARKETPLACE
            </p>
            <h2 className="mt-3 text-3xl font-bold text-[#102d43] sm:text-4xl">
              The services that move property forward.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              From finding the right professional to planning and developing
              your next project, HomePlace254 brings property services
              together.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="rounded-xl border border-slate-200 bg-white p-6 transition hover:border-[#087f8c] hover:shadow-lg"
              >
                <span className="text-sm font-bold tracking-widest text-[#c49a45]">
                  {service.icon}
                </span>
                <h3 className="mt-5 text-lg font-bold text-[#102d43]">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {service.description}
                </p>
                <span className="mt-5 inline-block font-semibold text-[#087f8c]">
                  Learn more →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="bg-[#102d43] py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#e7bd66]">
              BUILT AROUND TRUST
            </p>
            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Property decisions deserve confidence.
            </h2>
            <p className="mt-5 leading-8 text-slate-300">
              HomePlace254 is being built to connect property seekers,
              property owners and verified professionals through one
              integrated platform.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-block rounded-lg bg-[#087f8c] px-7 py-4 font-semibold text-white transition hover:bg-[#066b76]"
            >
              Join HomePlace254 →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              ["47", "Kenyan counties in our national vision"],
              ["01", "Connected property ecosystem"],
              ["Verified", "Identity and listing checks"],
              ["All-in-one", "Property and related services"],
            ].map(([value, label]) => (
              <div
                key={value}
                className="rounded-xl border border-white/15 bg-white/5 p-6"
              >
                <p className="text-2xl font-extrabold text-[#e7bd66]">
                  {value}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8">
        <h2 className="text-3xl font-bold text-[#102d43]">
          Your next move starts with HomePlace254.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">
          Find a place, discover an opportunity or connect with the people
          who can help make it happen.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link
            href="/rent"
            className="rounded-lg bg-[#087f8c] px-7 py-3.5 font-semibold text-white hover:bg-[#066b76]"
          >
            Explore Properties
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-[#102d43] px-7 py-3.5 font-semibold text-[#102d43] hover:bg-slate-100"
          >
            Create an Account
          </Link>
        </div>
      </section>
    </main>
  );
}
