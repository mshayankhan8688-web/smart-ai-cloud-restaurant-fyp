import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  Brain,
  Cloud,
  TrendingUp,
  MessageSquareText,
  ShoppingBag,
  Shield,
  Users,
  Server,
  BarChart3,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  UtensilsCrossed,
} from 'lucide-react';
import { RESTAURANT } from '@/data/restaurant';
import { FYP } from '@/data/fyp';
import { APP_SYSTEM_NAME } from '@/utils/constants';
import { menuItems, menuCategories } from '@/data/menu';
import { HERO_IMAGE, ABOUT_IMAGE, GALLERY_IMAGES, getFoodImage } from '@/utils/foodImages';
import { formatCurrency } from '@/utils/formatters';

const featuredDishes = menuItems
  .filter((item) => item.isFeatured || item.isPopular)
  .slice(0, 6);

const highlightIcons = [TrendingUp, ShoppingBag, MessageSquareText, Brain];

function scrollToHash(hash: string) {
  if (!hash || hash === '#') return;
  const id = hash.replace('#', '');
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

export function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const t = window.setTimeout(() => scrollToHash(location.hash), 80);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [location.hash, location.pathname]);

  return (
    <>
      {/* Home / Hero */}
      <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden scroll-mt-20">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Smart AI Integrated Cloud_Based Restaurant Management System platform"
            className="w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 hero-overlay" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center text-white pt-24 pb-16">
          <p className="text-primary-300 text-sm uppercase tracking-[0.3em] mb-4 animate-fade-in">
            {APP_SYSTEM_NAME}
          </p>
          <p className="text-white/70 text-xs uppercase tracking-[0.2em] mb-6">
            {FYP.domain} · {FYP.fields.join(' · ')}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.15] mb-6 animate-slide-up max-w-5xl mx-auto">
            {RESTAURANT.name}
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-4 font-light">
            {FYP.overview}
          </p>
          <p className="text-white/65 max-w-xl mx-auto mb-10 text-sm sm:text-base leading-relaxed">
            Forecast demand · Recommend products · Classify sentiment · Scale on the cloud
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-full shadow-xl shadow-black/30 transition-all hover:scale-[1.02]"
            >
              Open Staff Portal
              <ArrowRight size={18} />
            </Link>
            <a
              href="#ai"
              className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/50 hover:bg-white/10 text-white font-semibold rounded-full transition-all"
            >
              Explore AI Features
            </a>
          </div>

          <div className="mt-16 flex flex-wrap justify-center gap-8 sm:gap-14">
            {RESTAURANT.stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl sm:text-4xl font-bold text-primary-300">
                  {stat.value}
                </p>
                <p className="text-xs uppercase tracking-widest text-white/60 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-xs uppercase tracking-widest animate-pulse-soft">
          Scroll to discover
        </div>
      </section>

      {/* Home overview detail */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Home</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              {FYP.homeIntro.title}
            </h2>
            <div className="section-divider mb-4" />
            <p className="text-secondary-600 max-w-3xl mx-auto leading-relaxed">
              {FYP.homeIntro.detail}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {FYP.homeIntro.bullets.map((bullet) => (
              <div
                key={bullet}
                className="flex items-start gap-3 p-5 rounded-2xl bg-secondary-50 border border-secondary-100"
              >
                <CheckCircle2 className="text-primary-600 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-secondary-700 leading-relaxed">{bullet}</p>
              </div>
            ))}
          </div>

          <div className="text-center mb-12">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Project Description</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
              {FYP.problem.title}
            </h2>
            <div className="section-divider mb-4" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FYP.problem.points.map((point) => (
              <div
                key={point}
                className="p-6 rounded-2xl bg-secondary-50 border border-secondary-100 food-card-hover"
              >
                <div className="w-10 h-10 mb-4 rounded-full bg-primary-100 flex items-center justify-center text-primary-700">
                  <Brain size={18} />
                </div>
                <p className="text-sm text-secondary-700 leading-relaxed">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features */}
      <section id="ai" className="py-24 bg-secondary-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">
              AI Features
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-4">
              Artificial Intelligence Modules
            </h2>
            <div className="section-divider mb-4" />
            <p className="text-secondary-500 max-w-2xl mx-auto leading-relaxed">
              Four core AI capabilities turn restaurant data into decisions — forecasting demand,
              recommending products, classifying reviews, and answering staff questions in AI Chat Box.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FYP.aiFeatures.map((feature, i) => {
              const Icon = highlightIcons[i % highlightIcons.length] ?? Brain;
              return (
                <article
                  key={feature.title}
                  className="bg-white rounded-2xl border border-secondary-200 p-8 food-card-hover"
                >
                  <div className="w-12 h-12 mb-5 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-secondary-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-secondary-500 leading-relaxed mb-5">{feature.detail}</p>
                  <ul className="space-y-2">
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-secondary-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-600 mt-1.5 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Expected results */}
      <section id="results" className="py-24 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Outcomes</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-4">
              Expected Results & Final Product
            </h2>
            <div className="section-divider mb-4" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FYP.expectedResults.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-secondary-200 bg-secondary-50"
              >
                <BarChart3 className="text-primary-600 mb-4" size={22} />
                <h3 className="font-semibold text-secondary-900 mb-2">{item.title}</h3>
                <p className="text-sm text-secondary-500">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="py-24 bg-secondary-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Menu</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-4">
              {FYP.menuSection.title}
            </h2>
            <div className="section-divider mb-4" />
            <p className="text-secondary-500 max-w-2xl mx-auto leading-relaxed">
              {FYP.menuSection.detail}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {menuCategories
              .filter((c) => c.id !== 'all')
              .map((cat) => (
                <span
                  key={cat.id}
                  className="px-3 py-1.5 text-xs font-medium rounded-full bg-white border border-secondary-200 text-secondary-700"
                >
                  {cat.name}
                </span>
              ))}
          </div>

          <ul className="max-w-3xl mx-auto mb-12 space-y-2">
            {FYP.menuSection.notes.map((note) => (
              <li key={note} className="flex items-start gap-2 text-sm text-secondary-600">
                <UtensilsCrossed className="text-primary-600 shrink-0 mt-0.5" size={16} />
                {note}
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredDishes.map((dish) => (
              <article
                key={dish.id}
                className="group bg-white rounded-2xl overflow-hidden border border-secondary-200 food-card-hover"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={getFoodImage(dish.category, dish.image, dish.id)}
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  {(dish.isFeatured || dish.isPopular) && (
                    <span className="absolute top-4 left-4 flex items-center gap-1 px-3 py-1 bg-primary-600 text-white text-xs font-semibold rounded-full">
                      <Star size={12} fill="currentColor" />
                      {dish.isFeatured ? 'Chef Special' : 'Popular'}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start gap-3 mb-2">
                    <h3 className="font-display text-xl font-semibold text-secondary-900">{dish.name}</h3>
                    <span className="text-primary-600 font-semibold shrink-0">
                      {formatCurrency(dish.price)}
                    </span>
                  </div>
                  <p className="text-sm text-secondary-500 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-primary-600 text-primary-600 font-semibold rounded-full hover:bg-primary-600 hover:text-white transition-all"
            >
              View Full Menu Page
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-16">
            <div className="relative">
              <img
                src={ABOUT_IMAGE}
                alt="Restaurant operations"
                className="rounded-2xl shadow-2xl shadow-secondary-900/10 w-full h-[480px] object-cover"
              />
              <div className="absolute -bottom-6 -right-6 hidden sm:block bg-primary-600 text-white p-6 rounded-2xl shadow-xl max-w-[220px]">
                <p className="font-display text-2xl font-bold">FYP</p>
                <p className="text-sm text-primary-100 mt-1">AI platform for intelligent decisions</p>
              </div>
            </div>

            <div>
              <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">About</p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-6 leading-tight">
                {FYP.about.title}
              </h2>
              <p className="text-secondary-600 leading-relaxed mb-4">{FYP.about.lead}</p>
              {FYP.about.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="text-secondary-600 leading-relaxed mb-4">
                  {p}
                </p>
              ))}
              <blockquote className="border-l-4 border-primary-500 pl-6 py-2 mb-8">
                <p className="text-secondary-700 italic leading-relaxed">
                  &ldquo;{RESTAURANT.chefQuote.text}&rdquo;
                </p>
                <footer className="mt-3 text-sm font-semibold text-secondary-900">
                  — {RESTAURANT.chefQuote.author}, {RESTAURANT.chefQuote.role}
                </footer>
              </blockquote>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-primary-600 font-semibold hover:gap-3 transition-all"
              >
                Try the management portal
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FYP.about.highlights.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl border border-secondary-200 bg-secondary-50"
              >
                <p className="text-xs uppercase tracking-widest text-primary-600 mb-2">{item.title}</p>
                <p className="text-sm text-secondary-800 font-medium leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements & roles */}
      <section id="requirements" className="py-24 bg-secondary-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Requirements</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-secondary-900 mb-6">
                Functional & Non-Functional
              </h2>
              <ul className="space-y-4">
                {FYP.requirements.map((req) => (
                  <li
                    key={req}
                    className="flex items-start gap-3 p-4 rounded-xl bg-white border border-secondary-200"
                  >
                    <Shield className="text-primary-600 shrink-0 mt-0.5" size={18} />
                    <span className="text-sm text-secondary-700">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Beneficiaries</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-secondary-900 mb-6">
                Target Users
              </h2>
              <div className="space-y-4">
                {FYP.targetUsers.map((user) => (
                  <div
                    key={user.role}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white border border-secondary-200"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                      <Users size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-secondary-900">{user.role}</p>
                      <p className="text-sm text-secondary-500 mt-1">{user.benefit}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-secondary-500">
                Improves efficiency, reduces wastage, increases profit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tech */}
      <section id="tech" className="py-24 bg-secondary-900 text-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-400 text-sm uppercase tracking-[0.25em] mb-3">Tech</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold mb-4">Technologies Used</h2>
            <div className="section-divider bg-primary-400 mb-4" />
            <p className="text-secondary-400 max-w-2xl mx-auto text-sm leading-relaxed">
              Full-stack web architecture with a separate AI microservice — React frontend, Node API,
              Django + Pandas analytics, and AWS-ready deployment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {FYP.techDetails.map(({ label, value, detail }) => {
              const Icon =
                label === 'Frontend'
                  ? ShoppingBag
                  : label === 'Backend API'
                    ? Server
                    : label === 'AI Backend' || label === 'AI Libraries'
                      ? Brain
                      : Cloud;
              return (
                <div key={label} className="p-6 rounded-2xl bg-secondary-800 border border-secondary-700">
                  <Icon className="text-primary-400 mb-3" size={22} />
                  <p className="text-xs uppercase tracking-widest text-secondary-400 mb-2">{label}</p>
                  <p className="text-base font-semibold text-white mb-2">{value}</p>
                  <p className="text-sm text-secondary-400 leading-relaxed">{detail}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mb-8">
            <h3 className="font-display text-2xl font-semibold mb-2">Cloud Platform — AWS</h3>
            <p className="text-secondary-400 text-sm mb-8">Designed for secure, scalable deployment</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FYP.cloud.map((item) => (
              <div
                key={item.service}
                className="text-center p-6 rounded-2xl border border-secondary-700 bg-secondary-800/60"
              >
                <p className="font-display text-3xl font-bold text-primary-300 mb-2">{item.service}</p>
                <p className="text-sm text-secondary-400">{item.use}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitors */}
      <section id="competitors" className="py-24 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Market</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-4">
              Competitors / Related Products
            </h2>
            <div className="section-divider mb-4" />
            <p className="text-secondary-500 max-w-2xl mx-auto">{FYP.differentiator}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FYP.competitors.map((c) => (
              <div
                key={c.name}
                className="p-8 rounded-2xl border border-secondary-200 bg-secondary-50 text-center"
              >
                <h3 className="font-display text-2xl font-semibold text-secondary-900 mb-3">
                  {c.name}
                </h3>
                <p className="text-sm text-secondary-500">{c.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-24 bg-secondary-900 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-400 text-sm uppercase tracking-[0.25em] mb-3">Demo Venue</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
              The Dining Experience
            </h2>
            <div className="section-divider bg-primary-400 mb-4" />
            <p className="text-secondary-400 max-w-lg mx-auto">
              Restaurant imagery that grounds the platform in a real dining business.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {GALLERY_IMAGES.map((src, i) => (
              <div
                key={src}
                className={`overflow-hidden rounded-xl ${
                  i === 0 ? 'md:col-span-2 md:row-span-2' : ''
                }`}
              >
                <img
                  src={src}
                  alt={`Restaurant gallery ${i + 1}`}
                  className={`w-full object-cover transition-transform duration-500 hover:scale-105 ${
                    i === 0 ? 'h-full min-h-[280px] md:min-h-[400px]' : 'h-40 sm:h-48 md:h-52'
                  }`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 bg-secondary-50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-primary-600 text-sm uppercase tracking-[0.25em] mb-3">Contact</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-secondary-900 mb-4">
              {FYP.contact.title}
            </h2>
            <div className="section-divider mb-4" />
            <p className="text-secondary-500 max-w-2xl mx-auto leading-relaxed">
              {FYP.contact.detail}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-5">
              <div className="flex gap-4 p-5 rounded-2xl bg-white border border-secondary-200">
                <MapPin className="text-primary-600 shrink-0 mt-0.5" size={22} />
                <div>
                  <p className="font-semibold text-secondary-900 mb-1">Visit / Demo venue</p>
                  <p className="text-sm text-secondary-600">
                    {RESTAURANT.address}
                    <br />
                    {RESTAURANT.city}
                  </p>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-2xl bg-white border border-secondary-200">
                <Phone className="text-primary-600 shrink-0 mt-0.5" size={22} />
                <div>
                  <p className="font-semibold text-secondary-900 mb-1">Phone</p>
                  <a
                    href={`tel:${RESTAURANT.phone}`}
                    className="text-sm text-secondary-600 hover:text-primary-600"
                  >
                    {RESTAURANT.phone}
                  </a>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-2xl bg-white border border-secondary-200">
                <Mail className="text-primary-600 shrink-0 mt-0.5" size={22} />
                <div>
                  <p className="font-semibold text-secondary-900 mb-1">Email</p>
                  <a
                    href={`mailto:${RESTAURANT.email}?subject=Smart AI Integrated Cloud_Based Restaurant Management System FYP Demo`}
                    className="text-sm text-secondary-600 hover:text-primary-600"
                  >
                    {RESTAURANT.email}
                  </a>
                </div>
              </div>
              <div className="flex gap-4 p-5 rounded-2xl bg-white border border-secondary-200">
                <Clock className="text-primary-600 shrink-0 mt-0.5" size={22} />
                <div>
                  <p className="font-semibold text-secondary-900 mb-2">Hours</p>
                  <ul className="text-sm text-secondary-600 space-y-1">
                    {RESTAURANT.hours.map((h) => (
                      <li key={h.days}>
                        {h.days}: {h.time}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-white border border-secondary-200">
              <h3 className="font-display text-2xl font-semibold text-secondary-900 mb-3">
                What you can ask about
              </h3>
              <ul className="space-y-3 mb-8">
                {FYP.contact.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2 text-sm text-secondary-700">
                    <CheckCircle2 className="text-primary-600 shrink-0 mt-0.5" size={16} />
                    {topic}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`mailto:${RESTAURANT.email}?subject=Smart AI Integrated Cloud_Based Restaurant Management System FYP Demo`}
                  className="inline-flex justify-center items-center gap-2 px-6 py-3.5 bg-primary-600 text-white font-semibold rounded-full hover:bg-primary-700 transition-colors"
                >
                  Email Project Team
                  <ArrowRight size={16} />
                </a>
                <Link
                  to="/login"
                  className="inline-flex justify-center items-center gap-2 px-6 py-3.5 border-2 border-primary-600 text-primary-600 font-semibold rounded-full hover:bg-primary-50 transition-colors"
                >
                  Staff Login
                </Link>
              </div>
              <p className="mt-6 text-xs text-secondary-500">
                Demo admin: admin@restaurant.com · PIN 1234
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="reserve" className="py-24 bg-primary-600 relative overflow-hidden scroll-mt-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center text-white">
          <h2 className="font-display text-4xl sm:text-5xl font-bold mb-4">
            Start Managing Smarter
          </h2>
          <p className="text-primary-100 mb-10 text-lg">
            Sign in as Admin to open **AI Features** (forecast, recommendations, sentiment, waste) —
            or as Manager/Cashier to explore dashboards, POS, and reports.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="px-8 py-4 bg-white text-primary-700 font-bold rounded-full hover:bg-primary-50 transition-colors shadow-lg"
            >
              Staff Login / Sign Up
            </Link>
            <a
              href="#contact"
              className="px-8 py-4 border-2 border-white/60 text-white font-semibold rounded-full hover:bg-white/10 transition-colors"
            >
              Back to Contact
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
