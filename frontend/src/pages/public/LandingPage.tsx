import { useState } from "react";
import { ArrowRight, Heart, History, ShieldCheck, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import Logo, { BrandName } from "../../components/Logo";
import LandingSections from "./LandingSections";
import "./landing.css";

const previewScenarios = [
  {
    label: "Lối sống lành mạnh",
    score: 22,
    tone: "low",
    status: "Tình huống minh họa",
    factorLabel: "Yếu tố tích cực",
    factor: "Hoạt động thể lực",
  },
  {
    label: "Ít vận động & BMI cao",
    score: 48,
    tone: "medium",
    status: "Tình huống minh họa",
    factorLabel: "Yếu tố lưu ý",
    factor: "Ít vận động thể chất",
  },
  {
    label: "Nhiều yếu tố nguy cơ",
    score: 76,
    tone: "high",
    status: "Tình huống minh họa",
    factorLabel: "Yếu tố tác động",
    factor: "Huyết áp & Chỉ số BMI",
  },
] as const;

export default function LandingPage() {
  const [activePreview, setActivePreview] = useState(0);
  const preview = previewScenarios[activePreview];

  const selectPreview = (index: number) => {
    if (index === activePreview) return;
    setActivePreview(index);
  };

  return (
    <main className="landing-page">
      <nav className="landing-nav" aria-label="Điều hướng trang chủ">
        <div className="landing-container landing-nav-inner">
          <Link className="landing-brand" to="/" aria-label="Trang chủ DiaRisk VN">
            <Logo size={38} />
            <BrandName />
          </Link>
          <div className="landing-nav-links">
            <a href="#about">Giới thiệu</a>
            <a href="#knowledge">Kiến thức</a>
            <a href="#audience">Đối tượng</a>
            <a href="#process">Cách hoạt động</a>
          </div>
          <div className="landing-nav-actions">
            <Link className="landing-btn landing-btn-secondary" to="/login">Đăng nhập</Link>
            <Link className="landing-btn landing-btn-primary" to="/register">Tạo tài khoản</Link>
          </div>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-container landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-kicker"><i /><span>ĐÁNH GIÁ NGUY CƠ ĐÁI THÁO ĐƯỜNG</span></div>
            <h1>
              <span className="landing-hero-h1">Sàng lọc sớm nguy cơ<br />đái tháo đường</span>
              <span className="landing-hero-title-subtitle">Chủ động bảo vệ sức khỏe trước khi thăm khám.</span>
            </h1>
            <p>DiaRisk VN dùng mô hình AI để tham khảo các yếu tố liên quan đến nguy cơ đái tháo đường, với phần giải thích dành cho người dân và cán bộ y tế.</p>
            <div className="landing-hero-actions">
              <Link className="landing-btn landing-btn-primary landing-btn-large" to="/register">
                Bắt đầu đánh giá <ArrowRight aria-hidden="true" />
              </Link>
              <a className="landing-text-link" href="#process">Xem cách hoạt động</a>
            </div>
            <div className="landing-trust">
              <span><ShieldCheck aria-hidden="true" /> Ước tính tham khảo · Không chẩn đoán</span>
              <span><History aria-hidden="true" /> Theo dõi lịch sử cá nhân</span>
            </div>
          </div>

          <div className={`landing-hero-visual landing-preview-${preview.tone}`} aria-label="Minh họa kết quả sức khỏe tham khảo">
            <div className="landing-risk-card" aria-label={`Minh họa mức nguy cơ ${preview.tone === "medium" ? "trung bình" : preview.tone === "low" ? "thấp" : "cao"}, không phải kết quả y khoa`}>
              <div className={`landing-risk-ring landing-risk-${preview.tone}`}>
                <div className="landing-risk-content">
                  <small>Hình ảnh minh họa</small>
                  <strong>{preview.score}%</strong>
                  <span>Nguy cơ {preview.tone === "medium" ? "trung bình" : preview.tone === "low" ? "thấp" : "cao"}</span>
                </div>
              </div>
            </div>
            <div className={`landing-float-card landing-float-card-left landing-float-${preview.tone}`}>
              <span className="landing-float-icon"><Heart aria-hidden="true" /></span>
              <div><small>Chỉ số sức khỏe</small><b>{preview.status}</b></div>
            </div>
            <div className={`landing-float-card landing-float-card-right landing-float-${preview.tone}`}>
              <span className="landing-float-icon landing-float-icon-orange"><TrendingUp aria-hidden="true" /></span>
              <div><small>{preview.factorLabel}</small><b>{preview.factor}</b></div>
            </div>
            <div className="landing-preview" aria-label="Chọn kịch bản xem trước">
              <span>Thử xem trước:</span>
              {previewScenarios.map((item, index) => (
                <button
                  type="button"
                  key={item.label}
                  className={activePreview === index ? "is-active" : ""}
                  aria-pressed={activePreview === index}
                  onClick={() => selectPreview(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LandingSections />
    </main>
  );
}
