/**
 * WILLOW TREE FUNERALS  -  Contact Page
 * Design: Sacred Elegance  -  Royal Blue / Catholic-inspired
 * SEO: "contact willow tree funerals", "funeral director hurstville contact",
 *      "funeral home hurstville phone"
 * CRO: Phone number above fold, both locations, contact form
 */

import { getVisit } from "@/lib/visit";
import { useState, useEffect } from "react";
import { Phone, Mail, MapPin, Clock, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import SEOHead from "../components/SEOHead";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { COMPANY } from "../../../shared/company";
import { trpc } from "@/lib/trpc";
import { trackContactFormSubmit, trackPhoneClick } from "@/lib/analytics";

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://willowtreefunerals.com.au/" },
    { "@type": "ListItem", "position": 2, "name": "Contact Us", "item": "https://willowtreefunerals.com.au/contact" }
  ]
};

const schema = {
  "@context": "https://schema.org",
  "@type": "FuneralHome",
  "name": COMPANY.name,
  "url": "https://willowtreefunerals.com.au",
  "telephone": COMPANY.phone,
  "email": COMPANY.email,
  "address": {
    "@type": "PostalAddress",
    "streetAddress": COMPANY.street,
    "addressLocality": COMPANY.suburb,
    "addressRegion": COMPANY.state,
    "postalCode": COMPANY.postcode,
    "addressCountry": "AU"
  },
  "openingHours": "Mo-Su 00:00-23:59",
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": COMPANY.phone,
    "contactType": "customer service",
    "availableLanguage": "English",
    "hoursAvailable": "Mo-Su 00:00-23:59"
  }
};

export default function Contact() {
  useScrollReveal();

  useEffect(() => {
    const id = "breadcrumb-schema";
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("script");
      el.id = id;
      (el as HTMLScriptElement).type = "application/ld+json";
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(breadcrumbSchema);
    return () => { document.getElementById(id)?.remove(); };
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    suburb: "",
    enquiryType: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setSubmitError("");
      trackContactFormSubmit();
    },
    onError: (err) => {
      setSubmitError(err.message || "Something went wrong. Please call us directly.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    contactMutation.mutate({ ...formData, visit: getVisit() });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <>
      <SEOHead
        title="Contact Willow Tree Funerals | Funeral Director Hurstville | 02 8776 1667"
        description="Contact Willow Tree Funerals in Hurstville or Macquarie Links. Available 24/7. Call us on 02 8776 1667 or send an enquiry online. Serving all of Sydney's south and South West Sydney."
        canonical="/contact"
        schema={schema}
      />
      <Nav />

      {/* Hero */}
      <section className="bg-brand-navy py-28 pt-36">
        <div className="container max-w-3xl">
          <p className="section-label text-brand-gold mb-3">Contact Us</p>
          <h1 className="font-serif text-white text-4xl md:text-5xl lg:text-6xl font-semibold leading-tight mb-6">
            We're Here For You  -  Any Time, Day Or Night!
          </h1>
          <p className="text-white/70 text-lg leading-relaxed mb-8">
            Call our Family Care Specialists on <a href={COMPANY.phoneHref} className="text-brand-gold hover:text-white transition-colors font-semibold">{COMPANY.phone}</a>  -  available 24 hours a day, 7 days a week. Or send us an enquiry below and we will respond promptly.
          </p>
          {/* Quick contact bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <a href={COMPANY.phoneHref} className="btn-royal flex items-center gap-2" onClick={() => trackPhoneClick("contact_page_hero")}>
              <Phone size={15} /> Call {COMPANY.phone}
            </a>
            <a href={`mailto:${COMPANY.email}`} className="btn-outline border-white text-white hover:bg-white hover:text-brand-navy flex items-center gap-2">
              <Mail size={15} /> {COMPANY.email}
            </a>
          </div>
        </div>
      </section>

      {/* Locations + Form */}
      <section className="py-24 bg-brand-ivory">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16">

            {/* Locations */}
            <div>
              <p className="section-label mb-3">Our Locations</p>
              <h2 className="font-serif text-brand-navy text-3xl md:text-4xl font-semibold mb-8 leading-tight">
                Two Locations Across Sydney
              </h2>

              {/* Hurstville */}
              <div className="bg-white border border-brand-light-blue p-6 mb-6">
                <div className="flex items-start gap-3 mb-4">
                  <MapPin size={20} className="text-brand-gold mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-serif text-brand-navy text-xl font-semibold">Hurstville</h3>
                    <p className="text-brand-navy/70 text-sm">Primary Location  -  St George &amp; Sutherland Shire</p>
                  </div>
                </div>
                <div className="space-y-2 pl-8">
                  <p className="text-brand-navy/70 text-sm">{COMPANY.address}</p>
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-brand-royal shrink-0" />
                    <a href={COMPANY.phoneHref} className="text-brand-royal hover:text-brand-navy text-sm transition-colors">{COMPANY.phone}</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-brand-royal shrink-0" />
                    <a href={`mailto:${COMPANY.email}`} className="text-brand-royal hover:text-brand-navy text-sm transition-colors">{COMPANY.email}</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={13} className="text-brand-gold shrink-0" />
                    <span className="text-brand-navy/60 text-sm">Available 24 hours · 7 days a week</span>
                  </div>
                </div>
              </div>

              {/* Macquarie Links */}
              <div className="bg-white border border-brand-light-blue p-6 mb-8">
                <div className="flex items-start gap-3 mb-4">
                  <MapPin size={20} className="text-brand-gold mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-serif text-brand-navy text-xl font-semibold">Macquarie Links</h3>
                    <p className="text-brand-navy/70 text-sm">South West Sydney Location</p>
                  </div>
                </div>
                <div className="space-y-2 pl-8">
                  <p className="text-brand-navy/70 text-sm">Macquarie Links NSW 2565</p>
                  <p className="text-brand-navy/70 text-xs">Serving Campbelltown, Liverpool, Narellan, Gregory Hills &amp; surrounds</p>
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-brand-royal shrink-0" />
                    <a href={COMPANY.phoneHref} className="text-brand-royal hover:text-brand-navy text-sm transition-colors">{COMPANY.phone}</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={13} className="text-brand-gold shrink-0" />
                    <span className="text-brand-navy/60 text-sm">Available 24 hours · 7 days a week</span>
                  </div>
                </div>
              </div>

              {/* Map embed */}
              <div className="w-full h-64 bg-brand-light-blue/30 border border-brand-light-blue overflow-hidden">
                <iframe
                  title="Willow Tree Funerals  -  Hurstville"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3309.6!2d151.1!3d-33.97!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b12b9f0a1234567%3A0x0!2sHurstville+NSW+2220!5e0!3m2!1sen!2sau!4v1"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Contact Form: first on mobile, right column on desktop */}
            <div className="order-first lg:order-none">
              {/* Testimonial above form  -  social proof at decision point */}
              <div className="bg-brand-navy/5 border-l-4 border-brand-royal p-5 mb-8">
                <p className="font-serif italic text-brand-navy text-sm leading-relaxed mb-3">
                  "From the very first phone call at 2am, Bruce was calm, kind, and completely in control. He made an impossible situation feel manageable. We are forever grateful."
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-brand-royal flex items-center justify-center text-white text-[0.55rem] font-bold">DT</div>
                  <div>
                    <p className="text-brand-navy font-semibold text-xs">David &amp; Karen T.</p>
                    <p className="text-brand-navy/70 text-[0.6rem]">Sutherland · Google Review</p>
                  </div>
                  <div className="ml-auto flex gap-0.5">
                    {[1,2,3,4,5].map(s => <svg key={s} className="w-3 h-3 fill-amber-400" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
                  </div>
                </div>
              </div>
              <p className="section-label mb-3">Send an Enquiry</p>
              <h2 className="font-serif text-brand-navy text-3xl md:text-4xl font-semibold mb-2 leading-tight">
                We'll Respond Promptly
              </h2>
              <p className="text-brand-navy/60 text-sm mb-8">Usually within the hour. For urgent matters, please call us directly.</p>

              {submitted ? (
                <div
                  className="bg-brand-navy p-10 text-center"
                  style={{ animation: 'wtfFadeUp 0.5s ease forwards' }}
                >
                  <style>{`
                    @keyframes wtfFadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
                    @keyframes wtfScaleIn { from { opacity:0; transform:scale(0.5); } to { opacity:1; transform:scale(1); } }
                    .wtf-check-ring { animation: wtfScaleIn 0.4s 0.25s ease both; }
                  `}</style>
                  <div className="wtf-check-ring w-20 h-20 rounded-full bg-brand-gold/10 border-2 border-brand-gold flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={36} className="text-brand-gold" />
                  </div>
                  <h3 className="font-serif text-white text-2xl font-semibold mb-2">Enquiry Received</h3>
                  <p className="text-brand-gold text-sm font-medium tracking-wide uppercase mb-6">Thank you for reaching out</p>
                  <p className="text-white/70 leading-relaxed mb-8">
                    Our family care specialists have received your message and will be in touch shortly. For urgent matters, please call us directly.
                  </p>
                  <div className="bg-white/5 border border-white/10 p-6 mb-8 text-left">
                    <p className="text-brand-gold text-xs font-semibold uppercase tracking-widest mb-5">What Happens Next</p>
                    <div className="space-y-5">
                      {[
                        { step: '1', text: 'Your enquiry has been received by our team and is being reviewed now.' },
                        { step: '2', text: 'A family care specialist will call you back  -  usually within the hour during business hours.' },
                        { step: '3', text: 'We will guide you through every step with care, compassion, and no pressure.' },
                      ].map(({ step, text }) => (
                        <div key={step} className="flex items-start gap-4">
                          <div className="w-7 h-7 rounded-full bg-brand-gold/20 border border-brand-gold/40 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-brand-gold text-xs font-bold">{step}</span>
                          </div>
                          <p className="text-white/70 text-sm leading-relaxed">{text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <a href={COMPANY.phoneHref} className="btn-royal flex items-center justify-center gap-2 mx-auto w-fit" onClick={() => trackPhoneClick("contact_page_success")}>
                    <Phone size={15} /> Call Us Now: {COMPANY.phone}
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                        Your Name <span className="text-brand-gold">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors"
                        autoComplete="name"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                        Phone Number <span className="text-brand-gold">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors"
                        autoComplete="email"
                        placeholder="Your email address"
                      />
                    </div>
                    <div>
                      <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                        Your Suburb
                      </label>
                      <input
                        type="text"
                        name="suburb"
                        value={formData.suburb}
                        onChange={handleChange}
                        className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors"
                        autoComplete="address-level2"
                        placeholder="e.g. Hurstville"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                      Type of Enquiry
                    </label>
                    <select
                      name="enquiryType"
                      value={formData.enquiryType}
                      onChange={handleChange}
                      className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors"
                    >
                      <option value="">Please select...</option>
                      <option value="immediate">Immediate need  -  someone has just passed away</option>
                      <option value="planning">Planning a funeral service</option>
                      <option value="prearranging">Pre-arranging my own funeral</option>
                      <option value="pricing">Pricing enquiry</option>
                      <option value="catholic">Catholic funeral enquiry</option>
                      <option value="repatriation">Repatriation enquiry</option>
                      <option value="other">Other question</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-brand-navy/70 text-xs tracking-widest uppercase font-sans mb-2">
                      Your Message
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={5}
                      className="w-full border border-brand-light-blue bg-white px-4 py-3.5 text-brand-navy text-base focus:outline-none focus:border-brand-royal transition-colors resize-none"
                      placeholder="Please share any details that will help us assist you..."
                    />
                  </div>
                  {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm rounded">
                      {submitError}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      type="submit"
                      disabled={contactMutation.isPending}
                      className="btn-primary flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {contactMutation.isPending ? (
                        <><Loader2 size={14} className="animate-spin" /> Sending...</>
                      ) : (
                        <>Send Enquiry <ChevronRight size={14} /></>
                      )}
                    </button>
                    <a href={COMPANY.phoneHref} className="btn-outline flex items-center justify-center gap-2">
                      <Phone size={14} /> Or Call {COMPANY.phone}
                    </a>
                  </div>
                  <p className="text-brand-navy/60 text-xs flex items-center gap-1.5">
                    <svg className="w-3 h-3 text-brand-royal shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    Your information is kept strictly confidential and will only be used to respond to your enquiry.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
