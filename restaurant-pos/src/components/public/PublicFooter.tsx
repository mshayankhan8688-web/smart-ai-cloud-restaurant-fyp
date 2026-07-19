import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, UtensilsCrossed, Share2 } from 'lucide-react';
import { RESTAURANT } from '@/data/restaurant';
import { APP_SYSTEM_NAME, APP_TAGLINE } from '@/utils/constants';

export function PublicFooter() {
  return (
    <footer className="bg-secondary-900 text-secondary-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white">
                <UtensilsCrossed size={18} />
              </div>
              <div>
                <span className="font-display text-2xl font-bold text-white block">
                  {RESTAURANT.name}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-primary-400">
                  {APP_TAGLINE}
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-secondary-400 mb-4">
              {APP_SYSTEM_NAME} — {RESTAURANT.tagline}
            </p>
            <p className="text-xs text-secondary-500 mb-6 leading-relaxed">
              Final Year Project · Software Engineering · AI · Cloud Web Systems
            </p>
            <div className="flex gap-3">
              <a
                href={RESTAURANT.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors text-white text-xs font-bold"
                aria-label="Instagram"
              >
                IG
              </a>
              <a
                href={RESTAURANT.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-secondary-800 flex items-center justify-center hover:bg-primary-600 transition-colors text-white"
                aria-label="Facebook"
              >
                <Share2 size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-5">Visit Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin size={18} className="text-primary-400 shrink-0 mt-0.5" />
                <span>
                  {RESTAURANT.address}
                  <br />
                  {RESTAURANT.city}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone size={18} className="text-primary-400 shrink-0" />
                <a href={`tel:${RESTAURANT.phone}`} className="hover:text-white transition-colors">
                  {RESTAURANT.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail size={18} className="text-primary-400 shrink-0" />
                <a href={`mailto:${RESTAURANT.email}`} className="hover:text-white transition-colors">
                  {RESTAURANT.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-5">Hours</h3>
            <ul className="space-y-3 text-sm">
              {RESTAURANT.hours.map((h) => (
                <li key={h.days} className="flex gap-3">
                  <Clock size={16} className="text-primary-400 shrink-0 mt-0.5" />
                  <span>
                    <span className="text-white font-medium">{h.days}</span>
                    <br />
                    {h.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-5">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/#ai" className="hover:text-white transition-colors">
                  AI Features
                </Link>
              </li>
              <li>
                <Link to="/#tech" className="hover:text-white transition-colors">
                  Technologies
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-white transition-colors">
                  Demo Menu
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Staff Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-secondary-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-secondary-500">
          <p>© {new Date().getFullYear()} {RESTAURANT.name}. All rights reserved.</p>
          <p>FYP · Forecasting · Recommendations · Sentiment · AWS</p>
        </div>
      </div>
    </footer>
  );
}
