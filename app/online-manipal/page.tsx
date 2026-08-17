"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import EnquiryModal from "@/components/EnquiryModal";

/* ============================================================
   TYPES
   ============================================================ */

interface FormData {
  name: string;
  email: string;
  phone: string;
  program: string;
  state: string;
  source: string;
  campaign: string;
}

interface CourseItem {
  title: string;
  tag: string;
  duration: string;
  rating: string;
  students: string;
  img: string;
}

interface RankingItem {
  logo: string;
  text: string;
}

interface AdvantageItem {
  icon: string;
  title: string;
}

interface ManipalAdvItem {
  icon: string;
  title: string;
  desc: string;
}

interface TestimonialItem {
  text: string;
  name: string;
  course: string;
  img: string;
}

/* ============================================================
   STATIC DATA
   ============================================================ */

const MASTER_COURSES: CourseItem[] = [
  { title: "MBA", tag: "Most Popular", duration: "2 Years", rating: "4.8", students: "12,400", img: "/MBA.png" },
  { title: "MCA", tag: "Trending", duration: "2 Years", rating: "4.7", students: "9,800", img: "/mca.png" },
  { title: "M.Com", tag: "Finance", duration: "2 Years", rating: "4.6", students: "7,200", img: "/MCOM.png" },
  { title: "MSc", tag: "Science", duration: "2 Years", rating: "4.7", students: "5,500", img: "/ma.png" },
  { title: "MA", tag: "Arts", duration: "2 Years", rating: "4.5", students: "6,100", img: "/ma.png" },
];

const BACHELOR_COURSES: CourseItem[] = [
  { title: "BBA", tag: "Most Popular", duration: "3 Years", rating: "4.8", students: "15,000", img: "/BBA.png" },
  { title: "BCA", tag: "Trending", duration: "3 Years", rating: "4.7", students: "11,500", img: "/BCA.webp" },
  { title: "B.Com", tag: "Finance", duration: "3 Years", rating: "4.6", students: "9,000", img: "/bcom.png" },
  { title: "BA", tag: "Arts", duration: "3 Years", rating: "4.5", students: "7,800", img: "/ba.png" },
];

const RANKINGS: RankingItem[] = [
  { logo: "🏫", text: "Amongst Worlds Top 400 Universities (2025)" },
  { logo: "📋", text: "Degrees Evaluated by World Education Services" },
  { logo: "🏆", text: "Amongst India's Top 10 Universities (Management) 2024" },
  { logo: "📊", text: "Ranked 4th among all private universities in India by NIRF 2023" },
];

const ADVANTAGES: AdvantageItem[] = [
  { icon: "🌐", title: "Globally recognized Prestigious Degree" },
  { icon: "📚", title: "Industry relevant curriculum" },
  { icon: "💼", title: "100% placement assistance" },
  { icon: "💳", title: "Easy Financing Options" },
];

const MANIPAL_ADVANTAGES: ManipalAdvItem[] = [
  {
    icon: "🗓️",
    title: "Flexible & convenient schedule",
    desc: "Learn at your own pace with our flexible online learning platform that fits your busy lifestyle and work commitments.",
  },
  {
    icon: "👨‍🏫",
    title: "Experienced faculty & mentors",
    desc: "Learn from industry experts and experienced faculty members who bring real-world insights to your learning experience.",
  },
  {
    icon: "🎓",
    title: "At par with on-campus degrees",
    desc: "Our online degrees maintain the same academic rigor and quality as our on-campus programs, ensuring you receive world-class education.",
  },
  {
    icon: "🤝",
    title: "Prestigious Manipal alumni Network",
    desc: "Join a network of over 360,000 Manipal alumni worldwide and leverage connections for career growth and opportunities.",
  },
];

const TESTIMONIALS: TestimonialItem[] = [
  {
    text: "With over 2 years of work experience in accounting, I wanted to pursue an online M.Com degree to boost my career further and get a higher salary. Thanks to Online Manipal, I'm able to manage my work life and academics through flexible live classes and recorded sessions which are available on the portal.",
    name: "Syed Abdul Faizan",
    course: "M.COM",
    img: "👨‍💼",
  },
  {
    text: "I always wanted to pursue my higher education dream without quitting my job, and MU has made it possible for me through their online degrees. My online MCM degree has given me wings to fly and chase my career aspirations.",
    name: "Monika Sharma",
    course: "MCA Graduate",
    img: "👩‍💻",
  },
  {
    text: "Funding my undergraduate degree and my younger brother's education has been possible only because of Manipal University Jaipur's affordable online B.Com degree. Thanks to Online Manipal, I'm able to manage my work and academics.",
    name: "Sahana K",
    course: "B.COM",
    img: "👩‍🎓",
  },
];

const STATES: string[] = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];

const HERO_TAGS = ["MBA", "BBA", "MCA", "BCA", "BCOM", "MCOM", "MA/MSC"];

const RANKING_IMAGES = [
  { src: "/wes_accredation.png", alt: "WES" },
  { src: "/Accredation2.png", alt: "Accreditation 2" },
  { src: "/3accredation.png", alt: "Accreditation 3" },
  { src: "/4accredation.png", alt: "Accreditation 4" },
  { src: "/5accredation.png", alt: "Accreditation 5" },
  { src: "/6Accredation.png", alt: "Accreditation 6" },
  { src: "/accredattion7.png", alt: "Accreditation 7" },
  { src: "/8accredation.png", alt: "Accreditation 8" },
];

const TOP_STRIP_IMAGES = [
  { src: "/online_learning.png", alt: "Online Learning" },
  { src: "/student_support.png", alt: "Student Support" },
  { src: "/job_assistance.png", alt: "Job Assistance" },
  { src: "/ugc_apporved.png", alt: "UGC Approved" },
];

const ADV_360_IMAGES = ["/360_1.png", "/360_2.png", "/360_3.png", "/360_4.png"];

/* ============================================================
   SHARED STYLE CONSTANTS
   ============================================================ */

const PRIMARY = "#e85d26";
const DARK = "#1a1a2e";
const GREY_BG = "#f9f9f9";
const WHITE = "#ffffff";
const BORDER_GREY = "#ddd";
const TEXT_MUTED = "#666";

const BTN_PRIMARY_BASE: React.CSSProperties = {
  background: PRIMARY,
  color: WHITE,
  border: "none",
  borderRadius: 6,
  fontWeight: 700,
  cursor: "pointer",
};

const SECTION_STYLE: React.CSSProperties = {
  padding: "60px 40px",
  maxWidth: 1200,
  margin: "0 auto",
};

const SECTION_TITLE: React.CSSProperties = {
  textAlign: "center",
  fontSize: "1.8rem",
  fontWeight: 800,
  color: DARK,
  marginBottom: 40,
};

/* ============================================================
   SMALL PRESENTATIONAL SUB-COMPONENTS
   ============================================================ */

function Navbar({ onApply, isMobile }: { onApply: () => void; isMobile: boolean }) {
  return (
    <div style={{
      position: "fixed",
      top: 18, left: 8, right: 8,
      zIndex: 1000,
      borderRadius: 18,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: isMobile ? "12px 18px" : "14px 28px",
      background: "rgba(255, 255, 255, 0.92)",
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      boxShadow: "0 4px 28px rgba(0, 0, 0, 0.13)",
    } as React.CSSProperties}>
      <div style={{ fontSize: "1.4rem", fontWeight: 900 }}>
        <img src="/logo.webp" alt="Company Logo" style={{ maxWidth: "100%", height: "auto", display: "block" }} />
      </div>
      {!isMobile && (
        <button
          style={{
            ...BTN_PRIMARY_BASE,
            width: "auto",
            padding: "10px 24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
          }}
          onClick={onApply}
        >
          Apply Now
        </button>
      )}
    </div>
  );
}

function EnquiryForm({
  formData,
  loading,
  error,
  onChange,
  onSubmit,
  isMobile,
}: {
  formData: FormData;
  loading: boolean;
  error: string | null;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: FormEvent) => void;
  isMobile: boolean;
}) {
  const allCourses = [...MASTER_COURSES, ...BACHELOR_COURSES];

  const inputStyle: React.CSSProperties = {
    width: "100%",
    border: `1px solid ${BORDER_GREY}`,
    borderRadius: 6,
    padding: "10px 12px",
    fontSize: "0.9rem",
    marginBottom: 10,
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <>
      <style>{`
        .ef-input:focus, .ef-select:focus { border-color: ${PRIMARY} !important; }
      `}</style>
      <form
        className="ef-form"
        style={{
          background: WHITE,
          borderRadius: 12,
          padding: 28,
          width: isMobile ? "100%" : 340,
          color: "#222",
          flexShrink: 0,
          marginTop: 20,
          position: "relative",
          zIndex: 1,
          boxSizing: "border-box",
        }}
        onSubmit={onSubmit}
      >
        <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: DARK, marginBottom: 4 }}>
          Join 50,000+<br />Learners Across India
        </h3>
        <p style={{ fontSize: "0.8rem", color: TEXT_MUTED, marginBottom: 16 }}>
          Get expert guidance and career placement assistance
        </p>

        <input className="ef-input" name="name" placeholder="Full Name*" value={formData.name} onChange={onChange} required style={inputStyle} />
        <input className="ef-input" name="email" type="email" placeholder="Email ID*" value={formData.email} onChange={onChange} required style={inputStyle} />
        <input className="ef-input" name="phone" type="tel" placeholder="Mobile Number*" value={formData.phone} onChange={onChange} required style={inputStyle} />

        <select className="ef-select" name="program" value={formData.program} onChange={onChange} required style={inputStyle}>
          <option value="">Select Course*</option>
          {allCourses.map((c) => (
            <option key={c.title} value={c.title}>{c.title}</option>
          ))}
        </select>

        <select className="ef-select" name="state" value={formData.state} onChange={onChange} required style={inputStyle}>
          <option value="">Select State*</option>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        {error && (
          <p style={{ color: "red", fontSize: "0.8rem", textAlign: "center", marginBottom: 10 }}>{error}</p>
        )}

        <p style={{ fontSize: "0.7rem", color: "#999", textAlign: "center", marginTop: 8 }}>
          Your personal information is secure with us
        </p>
        <button
          type="submit"
          disabled={loading}
          style={{
            ...BTN_PRIMARY_BASE,
            width: "100%",
            padding: 12,
            fontSize: "1rem",
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Please wait..." : "Apply Now"}
        </button>
      </form>
    </>
  );
}

function Hero({
  formData,
  loading,
  error,
  onChange,
  onSubmit,
  onDownload,
  isMobile,
}: {
  formData: FormData;
  loading: boolean;
  error: string | null;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: FormEvent) => void;
  onDownload: () => void;
  isMobile: boolean;
}) {
  return (
    <div style={{
      position: "relative",
      padding: isMobile ? "100px 20px 40px" : "90px 40px 60px",
      display: "flex",
      gap: 60,
      alignItems: "flex-start",
      flexWrap: "wrap",
      flexDirection: isMobile ? "column" : "row",
      backgroundImage: "url('manipal_frame.png')",
      backgroundSize: "cover",
      backgroundPosition: "center center",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "scroll",
      boxSizing: "border-box",
    }}>
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(120deg, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.40) 55%, rgba(0,0,0,0.15) 100%)",
        zIndex: 0,
      }} />

      <div style={{
        flex: 1, minWidth: 320, color: WHITE, position: "relative", zIndex: 1,
      }}>
        <h1 style={{
          fontSize: isMobile ? "1.6rem" : "2.2rem",
          fontWeight: 800, lineHeight: 1.2, marginBottom: 20, marginTop: 20,
        }}>
          NAAC A+ Accredited Online Degrees from
        </h1>
        <span style={{
          display: "inline-block",
          background: WHITE, color: PRIMARY,
          padding: "5px 16px", borderRadius: 20,
          fontSize: "0.85rem", fontWeight: 700, marginBottom: 16,
        }}>
          Manipal University Jaipur (MUJ)
        </span>

        <div style={{
          display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 30, marginTop: 20,
        }}>
          {HERO_TAGS.map((t) => (
            <span key={t} style={{
              background: "rgba(255,255,255,0.9)", color: "black",
              border: "1px solid rgba(255,255,255,0.5)",
              padding: "4px 12px", borderRadius: 4,
              fontSize: "0.75rem", fontWeight: 600, letterSpacing: 0.5,
            }}>
              {t}
            </span>
          ))}
        </div>

        <button
          style={{
            border: "2px solid white", background: WHITE, color: "black",
            padding: "10px 24px", borderRadius: 6, cursor: "pointer",
            fontWeight: 600, fontSize: "0.9rem", marginBottom: 28,
          }}
          onClick={onDownload}
        >
          Download Brochure
        </button>

        <div style={{ display: "flex", gap: 0, flexWrap: "nowrap" }}>
          <div>
            <img src="/muj1.png" alt="NAAC" style={{ height: "auto", width: "auto", maxWidth: "100%" }} />
          </div>
        </div>
      </div>

      <EnquiryForm
        formData={formData} loading={loading} error={error}
        onChange={onChange} onSubmit={onSubmit} isMobile={isMobile}
      />
    </div>
  );
}

function TopImageStrip({ isDesktop }: { isDesktop: boolean }) {
  return (
    <div style={{ background: WHITE }}>
      <div style={SECTION_STYLE}>
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 40,
          flexWrap: isDesktop ? "nowrap" : "wrap",
        }}>
          {TOP_STRIP_IMAGES.map((img) => (
            <img key={img.src} src={img.src} alt={img.alt} style={{
              height: 310, width: "auto", objectFit: "contain", borderRadius: 12,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function RankingsSlider() {
  return (
    <>
      <style>{`
        @keyframes rk-slide {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div style={{ background: WHITE }}>
        <div style={SECTION_STYLE}>
          <h2 style={SECTION_TITLE}>Rankings & Accreditations</h2>
          <div style={{ overflow: "hidden", width: "100%" }}>
            <div style={{
              display: "flex",
              width: "max-content",
              animation: "rk-slide 15s linear infinite",
            }}>
              {[...RANKING_IMAGES, ...RANKING_IMAGES].map((img, i) => (
                <img key={`${img.src}-${i}`} src={img.src} alt={img.alt} style={{
                  width: 200, height: "auto", objectFit: "contain",
                  margin: "0 24px", flexShrink: 0,
                }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function CoursesSection({
  activeTab,
  courses,
  index,
  maxIndex,
  slidesPerView,
  onTab,
  onPrev,
  onNext,
  onEnroll,
}: {
  activeTab: "master" | "bachelor";
  courses: CourseItem[];
  index: number;
  maxIndex: number;
  slidesPerView: number;
  onTab: (tab: "master" | "bachelor") => void;
  onPrev: () => void;
  onNext: () => void;
  onEnroll: (title: string) => void;
}) {
  const cardBasis = slidesPerView === 1 ? "100%" : slidesPerView === 2 ? "calc(50% - 8px)" : "calc(33.333% - 10px)";

  return (
    <div style={{ background: GREY_BG }}>
      <div style={SECTION_STYLE}>
        <h2 style={SECTION_TITLE}>Explore Our Top Online Degree Courses</h2>

        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {(
            [
              ["master", "Master"],
              ["bachelor", "Bachelor's"],
            ] as const
          ).map(([key, label]) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => onTab(key)}
                style={{
                  padding: "8px 20px",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  border: `1px solid ${active ? PRIMARY : BORDER_GREY}`,
                  background: active ? PRIMARY : WHITE,
                  color: active ? WHITE : "#222",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
          <button
            onClick={onPrev}
            disabled={index === 0}
            style={{
              background: WHITE,
              border: `1px solid ${BORDER_GREY}`,
              color: "#222",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: index === 0 ? "not-allowed" : "pointer",
              fontWeight: 700,
              opacity: index === 0 ? 0.4 : 1,
            }}
          >
            &#8592;
          </button>

          <div style={{ overflow: "hidden", width: "100%", maxWidth: "100%" }}>
            <div style={{
              display: "flex",
              gap: 16,
              flexWrap: "nowrap",
              transition: "transform 300ms ease",
              willChange: "transform",
              transform: `translateX(calc(-${index * (100 / slidesPerView)}% - ${index * 16}px))`,
            }}>
              {courses.map((c, i) => (
                <div key={i} style={{
                  flex: `0 0 ${cardBasis}`,
                  border: `1px solid #eee`,
                  borderRadius: 12,
                  overflow: "hidden",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                  display: "flex",
                  flexDirection: "column",
                }}>
                  <div style={{
                    position: "relative",
                    height: 220,
                    background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                    <img src={c.img} alt={c.title} style={{
                      width: "100%", height: 220, objectFit: "contain", margin: 0, background: "transparent",
                    }} />
                    <span style={{
                      position: "absolute", top: 10, left: 10,
                      background: PRIMARY, color: WHITE,
                      fontSize: "0.7rem", padding: "3px 10px",
                      borderRadius: 20, fontWeight: 600,
                    }}>
                      {c.tag}
                    </span>
                  </div>
                  <div style={{ padding: 20, flex: 1 }}>
                    <h4 style={{
                      fontSize: "1.15rem", fontWeight: 700, marginBottom: 12, color: DARK,
                    }}>{c.title}</h4>
                    <div style={{
                      display: "flex", gap: 16, fontSize: "0.9rem", color: TEXT_MUTED, marginBottom: 14,
                    }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>🕐 {c.duration}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>⭐ {c.rating} Rating</span>
                    </div>
                    <div style={{ fontSize: "0.9rem", color: TEXT_MUTED, marginBottom: 14 }}>
                      👥 {c.students} Students
                    </div>
                    <button
                      onClick={() => onEnroll(c.title)}
                      style={{
                        ...BTN_PRIMARY_BASE,
                        width: "100%",
                        padding: 12,
                        fontSize: "1rem",
                      }}
                    >
                      Enroll Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onNext}
            disabled={index === maxIndex}
            style={{
              background: WHITE,
              border: `1px solid ${BORDER_GREY}`,
              color: "#222",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: index === maxIndex ? "not-allowed" : "pointer",
              fontWeight: 700,
              opacity: index === maxIndex ? 0.4 : 1,
            }}
          >
            &#8594;
          </button>
        </div>
      </div>
    </div>
  );
}

function Advantage360({ onDownload, isMobile, isDesktop }: { onDownload: () => void; isMobile: boolean; isDesktop: boolean }) {
  return (
    <div style={{
      background: "linear-gradient(90deg, #f4d58d 0%, #eab79a 45%, #e5a88e 100%)",
      padding: isMobile ? "40px 20px" : "80px 20px",
      textAlign: "center",
    }}>
      <h2 style={{
        textAlign: "center", fontSize: "1.8rem", fontWeight: 800, color: DARK,
      }}>
        Unlock The 360° Advantage
      </h2>
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
        flexWrap: isDesktop ? "nowrap" : "wrap",
        marginTop: 30,
      }}>
        {ADV_360_IMAGES.map((src, i) => (
          <img key={src} src={src} alt={`adv${i + 1}`} style={{
            height: "auto", width: "auto", objectFit: "contain",
          }} />
        ))}
      </div>
      <div>
        <button
          onClick={onDownload}
          style={{
            display: "block",
            textAlign: "center",
            background: PRIMARY,
            color: WHITE,
            border: "none",
            padding: "12px 32px",
            borderRadius: 6,
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "0.95rem",
            margin: "30px auto 0",
          }}
        >
          Download our Brochure
        </button>
      </div>
    </div>
  );
}

function ManipalAdvantagesSection({ isDesktop, isMobile }: { isDesktop: boolean; isMobile: boolean }) {
  return (
    <div style={{ background: WHITE }}>
      <div style={{ padding: isMobile ? "40px 20px" : "60px 40px", maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={SECTION_TITLE}>Online Manipal Advantages</h2>
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
          flexWrap: isDesktop ? "nowrap" : "wrap",
          marginTop: 25,
        }}>
          <img src="/manipal_advantage1.png" alt="Advantage 1" style={{
            maxWidth: isDesktop ? "70%" : "100%",
            height: "auto", borderRadius: 12,
          }} />
          <img src="/manipal_advantage2.png" alt="Advantage 2" style={{
            maxWidth: isDesktop ? "70%" : "100%",
            height: "auto", borderRadius: 12,
          }} />
        </div>
      </div>
    </div>
  );
}

function TestimonialsSection({ isMobile }: { isMobile: boolean }) {
  return (
    <div style={{
      background: GREY_BG,
      padding: isMobile ? "40px 20px" : "60px 40px",
    }}>
      <h2 style={{
        textAlign: "center", fontSize: "1.8rem", fontWeight: 800,
        color: DARK, marginBottom: 40,
      }}>
        Real Stories, Real Impact
      </h2>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 24,
        maxWidth: 1200,
        margin: "0 auto",
      }}>
        {TESTIMONIALS.map((t, i) => (
          <div key={i} style={{
            background: WHITE,
            borderRadius: 12,
            padding: "25px 20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            textAlign: "center",
            minHeight: 260,
          }}>
            <div style={{ marginBottom: 18 }}>{t.img}</div>
            <p style={{
              fontSize: 16, color: "#555", lineHeight: 1.6,
              marginBottom: 15,
            }}>{t.text}</p>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{t.name}</div>
              <div style={{ fontSize: "0.75rem", color: PRIMARY, fontWeight: 600 }}>{t.course}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer style={{
      background: DARK, color: "#aaa", textAlign: "center",
      padding: 20, fontSize: "0.75rem",
    }}>
      <p>
        Disclaimer: We act as a marketing service partner only. Manipal University hold full rights to request
        change or removal of any less relevant content. Images used are for illustrative purposes and do not
        directly represent the respective colleges or universities.
      </p>
      <p style={{ marginTop: 8 }}>© 2025 degree-admission.online All rights reserved.</p>
    </footer>
  );
}

function StickyMobileContact({ onCall, onChat, isMobile }: { onCall: () => void; onChat: () => void; isMobile: boolean }) {
  if (!isMobile) return null;
  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      zIndex: 1000, background: WHITE,
      borderTop: `1px solid #eee`,
      padding: "10px 16px",
      display: "flex", gap: 12,
    }}>
      <button onClick={onCall} style={{
        flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center",
        gap: 8, color: WHITE, padding: 12, borderRadius: 8,
        fontWeight: 700, fontSize: "1rem", background: PRIMARY,
        border: "none", cursor: "pointer",
      }}>
        <span>📞</span><span>Call Now</span>
      </button>
      <button onClick={onChat} style={{
        flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center",
        gap: 8, color: WHITE, padding: 12, borderRadius: 8,
        fontWeight: 700, fontSize: "1rem", background: "#25D366",
        border: "none", cursor: "pointer",
      }}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" style={{ width: 28, height: 28 }}>
          <path d="M20.52 3.48A11.91 11.91 0 0012.05 0C5.47 0 .1 5.37.1 11.95c0 2.1.55 4.15 1.6 5.97L0 24l6.26-1.64a11.9 11.9 0 005.8 1.48h.01c6.58 0 11.95-5.37 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41z" />
        </svg>
        <span>Live Chat</span>
      </button>
    </div>
  );
}

/* ============================================================
   MAIN PAGE COMPONENT
   ============================================================ */

export default function OnlineManipalPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    program: "",
    state: "",
    source: "",
    campaign: "Google_Search",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [slidesPerView, setSlidesPerView] = useState<number>(3);
  const [activeTab, setActiveTab] = useState<"master" | "bachelor">("master");
  const [index, setIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  const isMobile = viewportWidth <= 768;
  const isDesktop = viewportWidth >= 768;

  const courses = activeTab === "master" ? MASTER_COURSES : BACHELOR_COURSES;
  const maxIndex = Math.max(0, courses.length - slidesPerView);

  const openEnquiry = (courseName: string = "") => {
    setSelectedCourse(courseName);
    setIsModalOpen(true);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTab = (tab: "master" | "bachelor") => {
    setActiveTab(tab);
    setIndex(0);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const cleanPhone = formData.phone.replace(/\D/g, "");
      if (cleanPhone.length !== 10) {
        setError("Please enter a valid 10-digit phone number.");
        setLoading(false);
        return;
      }

      const payload = {
        ...formData,
        phone: cleanPhone,
        source: typeof window !== "undefined" ? window.location.href : "",
        url: typeof window !== "undefined" ? window.location.href : "",
      };

      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.ok) {
        router.push("/thank-you?source=google");
      } else {
        setError(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      setError("An error occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      setFormData((prev) => ({ ...prev, source: window.location.href }));
    }
  }, []);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, source: "manipal" }));
  }, []);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setViewportWidth(w);
      setSlidesPerView(w <= 640 ? 1 : w <= 900 ? 2 : 3);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (index > maxIndex) setIndex(maxIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesPerView, activeTab]);

  return (
    <div style={{
      boxSizing: "border-box", margin: 0, padding: 0,
      width: "100%", maxWidth: "100%", overflowX: "hidden",
      fontFamily: "'Segoe UI', sans-serif", color: "#222", background: WHITE,
      paddingBottom: isMobile ? 84 : 0,
    }}>
      <Navbar onApply={() => openEnquiry()} isMobile={isMobile} />

      <Hero
        formData={formData}
        loading={loading}
        error={error}
        onChange={handleInput}
        onSubmit={handleSubmit}
        onDownload={() => openEnquiry()}
        isMobile={isMobile}
      />

      <TopImageStrip isDesktop={isDesktop} />
      <RankingsSlider />

      <CoursesSection
        activeTab={activeTab}
        courses={courses}
        index={index}
        maxIndex={maxIndex}
        slidesPerView={slidesPerView}
        onTab={handleTab}
        onPrev={() => setIndex((i) => Math.max(i - 1, 0))}
        onNext={() => setIndex((i) => Math.min(i + 1, maxIndex))}
        onEnroll={(title) => openEnquiry(title)}
      />

      <Advantage360 onDownload={() => openEnquiry()} isMobile={isMobile} isDesktop={isDesktop} />
      <ManipalAdvantagesSection isDesktop={isDesktop} isMobile={isMobile} />
      <TestimonialsSection isMobile={isMobile} />
      <SiteFooter />

      <StickyMobileContact onCall={() => openEnquiry()} onChat={() => openEnquiry()} isMobile={isMobile} />

      <EnquiryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultCourse={selectedCourse}
        campaign="Google_Search"
        conversionSource="google"
      />
    </div>
  );
}
