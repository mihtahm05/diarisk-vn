import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, Bike, CheckCircle2, ClipboardCheck, Clock3, Eye, ChevronDown,
  Globe2, HeartPulse, History, KeyRound, LockKeyhole, Scale, ShieldCheck, Stethoscope, Users, Utensils, Zap,
} from "lucide-react";
import Logo, { BrandName } from "../../components/Logo";
import diabetesMapImage from "../../assets/images/idf-diabetes-map-2024.png";

export default function LandingSections() {
  return (
    <>
      <About /><ExperienceModes /><Awareness /><TargetAudience /><HowItWorks /><TrustAndFaq />
      <MedicalNote /><FinalCta /><Footer />
    </>
  );
}

export function Hero() {
  return (
    <section className="landing-hero" aria-labelledby="hero-title">
      <div className="landing-container landing-hero-grid">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow"><span />Sàng lọc nguy cơ đái tháo đường bằng AI</p>
          <h1 id="hero-title"><span>Hiểu sớm nguy cơ sức khỏe</span><span>để chủ động hơn mỗi ngày.</span></h1>
          <p className="landing-hero-lead">DiaRisk VN giúp người dân và cán bộ y tế đánh giá các yếu tố liên quan đến nguy cơ đái tháo đường theo cách dễ hiểu, minh bạch và có giải thích.</p>
          <div className="landing-hero-actions">
            <Link className="landing-btn landing-btn-primary landing-btn-large" to="/register">Bắt đầu đánh giá <ArrowRight aria-hidden="true" /></Link>
            <a className="landing-text-link" href="#process">Xem cách hoạt động</a>
          </div>
          <div className="landing-trust">
            <span><ShieldCheck aria-hidden="true" />Kết quả mang tính tham khảo · Không thay thế chẩn đoán của bác sĩ</span>
            <span><History aria-hidden="true" />Theo dõi lịch sử cá nhân</span>
          </div>
        </div>
        <div className="landing-preview-wrap" aria-label="Hình minh họa kết quả tham khảo">
          <div className="landing-preview-card">
            <div className="landing-preview-heading"><div><small>KẾT QUẢ ƯỚC TÍNH</small><strong>Bản đánh giá tham khảo</strong></div><span>Hình minh họa</span></div>
            <div className="landing-preview-score"><div className="landing-score-ring"><strong>38%</strong><span>mức ước tính</span></div></div>
            <div className="landing-preview-factors">
              <div><span className="landing-factor-icon landing-factor-amber"><Activity aria-hidden="true" /></span><p><small>Yếu tố cần lưu ý</small><strong>Hoạt động thể lực</strong></p></div>
              <div><span className="landing-factor-icon landing-factor-blue"><HeartPulse aria-hidden="true" /></span><p><small>Thông tin sức khỏe</small><strong>Chỉ số cơ thể</strong></p></div>
            </div>
            <p className="landing-preview-note">Hình minh họa, không phải kết quả thật</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function About() {
  const stages = [
    [Utensils, "Ăn uống", "Thức ăn được tiêu hóa, một phần thành glucose để cơ thể sử dụng."],
    [KeyRound, "Insulin", "Insulin như chiếc chìa khóa, giúp glucose đi từ máu vào tế bào."],
    [Zap, "Năng lượng", "Tế bào sử dụng glucose làm năng lượng cho các hoạt động của cơ thể."],
  ] as const;

  return (
    <section className="landing-section" id="about" aria-labelledby="about-title">
      <div className="landing-container">
        <div className="landing-section-heading">
          <span className="landing-eyebrow">ĐÁI THÁO ĐƯỜNG LÀ GÌ?</span>
          <h2 id="about-title">Bệnh thường tiến triển âm thầm, hiểu sớm để phòng sớm</h2>
          <p>Đái tháo đường là tình trạng đường huyết cao kéo dài. Điều này có thể xảy ra khi cơ thể không tạo đủ insulin hoặc không sử dụng insulin hiệu quả.</p>
        </div>
        <div className="landing-metabolism-grid">
          {stages.map(([Icon, title, description], index) => (
            <article className="landing-metabolism-card" key={title}>
              <span className="landing-metabolism-icon"><Icon aria-hidden="true" /></span>
              <span className="landing-metabolism-step">BƯỚC {index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <p className="landing-about-note">Ở giai đoạn đầu, nhiều người chưa có triệu chứng rõ ràng, vì vậy sàng lọc sớm rất quan trọng.</p>
      </div>
    </section>
  );
}

export function ExperienceModes() {
  return (
    <section className="landing-section landing-experience" id="experience" aria-labelledby="experience-title">
      <div className="landing-container">
        <header className="landing-experience-heading">
          <span className="landing-eyebrow">THIẾT KẾ CHO CỘNG ĐỒNG &amp; Y TẾ CƠ SỞ</span>
          <h2 id="experience-title">Hai chế độ trải nghiệm thực tế, sát với nhu cầu sử dụng</h2>
          <p>Giao diện tự điều chỉnh ngôn ngữ giải thích và độ sâu thông tin, phù hợp với người dân tự theo dõi hoặc cán bộ y tế sàng lọc.</p>
        </header>
        <div className="landing-experience-grid">
          <article className="landing-experience-card">
            <div className="landing-experience-media landing-experience-community">
              <svg className="landing-experience-illustration" viewBox="0 0 640 320" role="img" aria-label="Minh họa người dân theo dõi thông tin sức khỏe">
                <rect x="70" y="46" width="500" height="228" rx="28" fill="#dbeafe" />
                <circle cx="245" cy="142" r="44" fill="#60a5fa" />
                <path d="M168 254c8-50 37-76 77-76s69 26 77 76" fill="#2563eb" />
                <circle cx="390" cy="154" r="35" fill="#34d399" />
                <path d="M330 254c7-41 29-63 60-63s53 22 60 63" fill="#0f766e" />
                <rect x="433" y="72" width="82" height="44" rx="12" fill="#fff" />
                <path d="M454 94h40m-20-12v24" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" />
              </svg>
              <div className="landing-experience-image-copy">
                <span>DÀNH CHO CỘNG ĐỒNG &amp; GIA ĐÌNH</span>
                <div><h3>Tự sàng lọc &amp; theo dõi tại nhà</h3><small>Dễ sử dụng</small></div>
              </div>
            </div>
            <div className="landing-experience-content">
              <p>Sử dụng ngôn ngữ đời thường, phù hợp để cá nhân và gia đình cùng theo dõi sức khỏe. Gợi ý yếu tố liên quan và hướng dẫn lối sống để chủ động trao đổi với nhân viên y tế.</p>
              <ul>
                <li><CheckCircle2 aria-hidden="true" />Không cần xét nghiệm máu để bắt đầu khai báo</li>
                <li><CheckCircle2 aria-hidden="true" />Gợi ý thay đổi lối sống và lưu lịch sử theo dõi</li>
              </ul>
              <Link className="landing-experience-link landing-experience-link-community" to="/register">Trải nghiệm dành cho người dân <ArrowRight aria-hidden="true" /></Link>
            </div>
          </article>
          <article className="landing-experience-card landing-experience-card-clinical">
            <div className="landing-experience-media landing-experience-clinical">
              <svg className="landing-experience-illustration" viewBox="0 0 640 320" role="img" aria-label="Minh họa cán bộ y tế xem thông tin sàng lọc">
                <rect x="70" y="46" width="500" height="228" rx="28" fill="#ccfbf1" />
                <rect x="142" y="84" width="236" height="145" rx="16" fill="#fff" />
                <path d="M172 193h42l24-43 27 27 25-53 34 69" fill="none" stroke="#0f766e" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="452" cy="131" r="38" fill="#2dd4bf" />
                <path d="M383 248c7-49 32-76 69-76s62 27 69 76" fill="#0f766e" />
                <path d="M439 130h26m-13-13v26" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
              </svg>
              <div className="landing-experience-image-copy">
                <span>DÀNH CHO CÁN BỘ Y TẾ</span>
                <div><h3>Hỗ trợ phân tầng &amp; tư vấn lâm sàng</h3><small>SHAP · AI có giải thích</small></div>
              </div>
            </div>
            <div className="landing-experience-content">
              <p>Hỗ trợ cán bộ y tế xem xét yếu tố nguy cơ, tiền sử sức khỏe và mức đóng góp SHAP khi tư vấn. Kết quả chỉ mang tính tham khảo, không thay thế đánh giá chuyên môn.</p>
              <ul>
                <li><CheckCircle2 aria-hidden="true" />Tham khảo yếu tố đóng góp như BMI, huyết áp và bệnh đồng mắc</li>
                <li><CheckCircle2 aria-hidden="true" />Hỗ trợ sàng lọc và trao đổi trong buổi tư vấn</li>
              </ul>
              <Link className="landing-experience-link landing-experience-link-clinical" to="/login">Đăng nhập để xem phân tích SHAP <ArrowRight aria-hidden="true" /></Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function Awareness() {
  const globalTrend = [
    ["Năm 2000", "151 triệu", 18],
    ["Năm 2011", "366 triệu", 43],
    ["Năm 2024 (Hiện tại)", "589 triệu", 69],
    ["Năm 2050 (Dự báo)", "853 triệu (+45%)", 100],
  ] as const;
  const undiagnosedRates = [
    ["Châu Phi (AFR)", "53,6%"],
    ["Tây Thái Bình Dương (bao gồm Việt Nam)", "50,1%"],
    ["Đông Nam Á (SEA)", "46,4%"],
    ["Bắc Mỹ & Caribe (NAC)", "24,2%"],
  ] as const;

  return (
    <section className="landing-section landing-epidemiology" id="knowledge" aria-labelledby="knowledge-title">
      <div className="landing-container">
        <header className="landing-epi-heading">
          <span className="landing-eyebrow">BỨC TRANH DỊCH TỄ HỌC TOÀN CẦU &amp; VIỆT NAM</span>
          <h2 id="knowledge-title">Gánh nặng đái tháo đường đang gia tăng âm thầm</h2>
          <p>Phần lớn người mắc đái tháo đường típ 2 có thể không có triệu chứng rõ rệt trong nhiều năm đầu. Tìm hiểu nguy cơ sớm giúp mỗi người chủ động trao đổi với nhân viên y tế.</p>
        </header>
        <div className="landing-epi-stat-grid" aria-label="Số liệu dịch tễ học đái tháo đường">
          <article className="landing-epi-stat landing-epi-stat-blue">
            <div className="landing-epi-stat-label"><span>TOÀN CẦU (2024)</span><b>IDF Atlas</b></div>
            <strong>589 triệu</strong>
            <p>Người trưởng thành (20–79 tuổi) đang sống chung với đái tháo đường trên toàn thế giới.</p>
            <small>Nguồn: IDF Diabetes Atlas, 11th Edition (2024) · <a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Atlas</a></small>
          </article>
          <article className="landing-epi-stat landing-epi-stat-orange">
            <div className="landing-epi-stat-label"><span>CHƯA CHẨN ĐOÁN</span><b>43% ca bệnh</b></div>
            <strong>~252 triệu</strong>
            <p>Người trưởng thành mắc đái tháo đường nhưng chưa từng được chẩn đoán, làm tăng nguy cơ biến chứng.</p>
            <small>Nguồn: IDF Diabetes Atlas, 11th Edition (2024) · <a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Atlas</a></small>
          </article>
          <article className="landing-epi-stat landing-epi-stat-teal">
            <div className="landing-epi-stat-label"><span>TẠI VIỆT NAM</span><b>~7,1% dân số</b></div>
            <strong>~7 triệu</strong>
            <p>Người mắc đái tháo đường tại Việt Nam; số liệu ước tính cần được xem xét theo nguồn và phương pháp.</p>
            <small>Nguồn: Bộ Y tế Việt Nam · Điều tra quốc gia BKLN (STEPS).</small>
          </article>
          <article className="landing-epi-stat landing-epi-stat-pink">
            <div className="landing-epi-stat-label"><span>DỰ BÁO NĂM 2050</span><b>+45% tăng</b></div>
            <strong>853 triệu</strong>
            <p>Số người trưởng thành dự báo mắc đái tháo đường năm 2050 nếu không có biện pháp dự phòng hiệu quả.</p>
            <small>Nguồn: IDF Diabetes Atlas, 11th Edition (2024–2050) · <a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Atlas</a></small>
          </article>
        </div>

        <section className="landing-map-dashboard" aria-labelledby="landing-map-title">
          <header className="landing-map-header">
            <div>
              <span className="landing-map-kicker"><Globe2 aria-hidden="true" /> BẢN ĐỒ DỊCH TỄ HỌC THẾ GIỚI</span>
              <span className="landing-map-source">Dữ liệu chuẩn hóa IDF 2024</span>
              <h3 id="landing-map-title">Ước tính tổng số người trưởng thành (20–79 tuổi) mắc đái tháo đường năm 2024</h3>
              <p>Màu sắc thể hiện ước tính số người mắc theo quốc gia; không thay thế dữ liệu dịch tễ tại địa phương.</p>
            </div>
            <div className="landing-map-filters" aria-label="Phạm vi dữ liệu">
              <span className="is-active">Toàn cầu</span><span>Việt Nam</span><span>Tây Thái Bình Dương</span><span>Nhóm 20+ tuổi</span>
            </div>
          </header>
          <div className="landing-map-body">
            <div className="landing-map-visual">
              <img src={diabetesMapImage} alt="Bản đồ ước tính số người trưởng thành mắc đái tháo đường theo quốc gia năm 2024, nguồn IDF" />
              <span className="landing-map-marker" aria-hidden="true" />
              <div className="landing-map-focus" role="note">
                <span aria-hidden="true" />
                <div><strong>Tiêu điểm: Việt Nam (2024)</strong><small>Nằm trong khu vực Tây Thái Bình Dương (WP) – khu vực có số người mắc đái tháo đường cao nhất thế giới.</small></div>
              </div>
            </div>
            <aside className="landing-map-sidebar">
              <div className="landing-map-legend-section">
                <h4>PHÂN TẦNG SỐ LƯỢNG (NGƯỜI)</h4>
                <ul className="landing-map-legend">
                  <li><i className="map-legend-blue" />&lt; 100 nghìn</li>
                  <li><i className="map-legend-navy" />100 – &lt; 500 nghìn</li>
                  <li><i className="map-legend-violet" />500 nghìn – &lt; 1 triệu</li>
                  <li><i className="map-legend-pink" />1 – &lt; 10 triệu</li>
                  <li><i className="map-legend-red" />10 – &lt; 20 triệu</li>
                  <li><i className="map-legend-maroon" />≥ 20 triệu (TQ, Ấn Độ, Mỹ...)</li>
                  <li><i className="map-legend-gray" />Chưa có ước tính</li>
                </ul>
              </div>
              <div className="landing-map-top-countries">
                <h4>TOP 3 QUỐC GIA (2024)</h4>
                <p><b>1. Trung Quốc</b><strong>148,0M</strong></p>
                <p><b>2. Ấn Độ</b><strong>89,8M</strong></p>
                <p><b>3. Hoa Kỳ</b><strong>38,5M</strong></p>
              </div>
            </aside>
          </div>
          <footer className="landing-map-footnote">
            <span>Nguồn dữ liệu tham khảo: International Diabetes Federation (IDF), <a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Diabetes Atlas, 11th Edition (2024)</a>.</span>
            <span>Màu sắc biểu thị số người mắc, không phải tỷ lệ hiện mắc.</span>
          </footer>
        </section>

        <div className="landing-epi-analytics">
          <article className="landing-epi-chart landing-epi-trend">
            <div className="landing-epi-chart-heading"><span>BIỂU ĐỒ DỊCH TỄ #02</span><b>2000 – 2050</b></div>
            <h3>Xu hướng gia tăng số người trưởng thành mắc đái tháo đường toàn cầu</h3>
            <p className="landing-epi-chart-intro">Đơn vị: triệu người (nhóm tuổi 20–79).</p>
            <div className="landing-trend-bars">{globalTrend.map(([year, count, width], index) => <div className={`landing-trend-row landing-trend-row-${index + 1}`} key={year}><div><span>{year}</span><b>{count}</b></div><i><span style={{ width: `${width}%` }} /></i></div>)}</div>
            <small>Nguồn: <a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Diabetes Atlas, 11th Edition</a> (2000–2024); số liệu năm 2050 dựa trên mô hình dự báo.</small>
          </article>
          <article className="landing-epi-chart landing-epi-diagnosis">
            <div className="landing-epi-chart-heading"><span>BIỂU ĐỒ LÂM SÀNG #03</span><b>WHO / IDF</b></div>
            <h3>Tỷ lệ người mắc đái tháo đường chưa được chẩn đoán theo khu vực</h3>
            <p className="landing-epi-chart-intro">Chẩn đoán muộn làm tăng nguy cơ biến chứng và ảnh hưởng lâu dài.</p>
            <div className="landing-diagnosis-bars">{undiagnosedRates.map(([region, rate], index) => <div className={`landing-diagnosis-row landing-diagnosis-row-${index + 1}`} key={region}><div><span>{region}</span><b>{rate} chưa chẩn đoán</b></div><i><span style={{ width: rate.replace(",", ".") }} /></i></div>)}</div>
            <small>Nguồn: IDF Diabetes Atlas, 11th Edition (2024) · Ước tính theo khu vực địa lý.</small>
          </article>
        </div>

        <section className="landing-complication-section" aria-labelledby="landing-complication-title">
          <header className="landing-epi-heading landing-complication-heading">
            <span className="landing-eyebrow">TRỰC QUAN HÓA KIẾN THỨC Y KHOA</span>
            <h2 id="landing-complication-title">Vì sao cần phát hiện sớm trước khi có biến chứng?</h2>
            <p>Đường huyết tăng cao kéo dài có thể gây tổn thương mạch máu và nhiều cơ quan. Trao đổi với nhân viên y tế để được tư vấn đánh giá phù hợp.</p>
          </header>
          <div className="landing-complication-cards">
            <article className="landing-complication-card complication-heart">
              <span className="landing-complication-icon"><HeartPulse aria-hidden="true" /></span>
              <span className="landing-complication-badge">Nguy cơ gấp 2–3 lần</span>
              <h3>Biến chứng tim mạch</h3>
              <p>Đường huyết cao kéo dài có thể làm tăng nguy cơ xơ vữa động mạch vành, tăng huyết áp, nhồi máu cơ tim và đột quỵ.</p>
            </article>
            <article className="landing-complication-card complication-eye">
              <span className="landing-complication-icon"><Eye aria-hidden="true" /></span>
              <span className="landing-complication-badge">Tổn thương vi mạch</span>
              <h3>Bệnh võng mạc mắt</h3>
              <p>Tổn thương mạch máu ở võng mạc có thể ảnh hưởng thị lực; khám mắt định kỳ giúp phát hiện và xử trí sớm.</p>
            </article>
            <article className="landing-complication-card complication-kidney">
              <span className="landing-complication-icon"><Activity aria-hidden="true" /></span>
              <span className="landing-complication-badge">Suy giảm chức năng lọc</span>
              <h3>Bệnh thận đái tháo đường</h3>
              <p>Bệnh có thể ảnh hưởng chức năng lọc của thận theo thời gian. Nhân viên y tế có thể tư vấn xét nghiệm theo dõi phù hợp.</p>
            </article>
            <article className="landing-complication-card complication-lifestyle">
              <span className="landing-complication-icon"><CheckCircle2 aria-hidden="true" /></span>
              <span className="landing-complication-badge">Hiệu quả dự phòng 58%</span>
              <h3>Can thiệp lối sống</h3>
              <p>Vận động khoảng 150 phút mỗi tuần, kiểm soát cân nặng và dinh dưỡng cân bằng có thể hỗ trợ phòng ngừa ở nhóm nguy cơ cao.</p>
            </article>
          </div>
          <p className="landing-complication-source">Tài liệu tham khảo: Bộ Y tế Việt Nam — hướng dẫn chẩn đoán và điều trị đái tháo đường típ 2; WHO; <a href="https://www.nejm.org/doi/full/10.1056/NEJMoa012512" target="_blank" rel="noreferrer">nghiên cứu DPP (giảm 58% nguy cơ ở nhóm nguy cơ cao)</a>.</p>
        </section>
      </div>
    </section>
  );
}

export function TargetAudience() {
  const groups = [["Thừa cân / béo phì", Scale], ["Ít vận động", Bike], ["Người thân mắc bệnh", Users], ["Từ 45 tuổi trở lên", Clock3], ["Tăng huyết áp / rối loạn mỡ máu", HeartPulse], ["Tiền sử đái tháo đường thai kỳ", ClipboardCheck]] as const;
  return (
    <section className="landing-section" id="audience" aria-labelledby="audience-title">
      <div className="landing-container">
        <div className="landing-section-heading">
          <span className="landing-eyebrow">ĐỐI TƯỢNG</span>
          <h2 id="audience-title">Bạn có thuộc nhóm nên lưu tâm?</h2>
          <p>Các yếu tố này giúp bạn cân nhắc trao đổi với nhân viên y tế về việc kiểm tra phù hợp.</p>
        </div>
        <div className="landing-audience-grid">{groups.map(([label, Icon]) => <article key={label}><Icon aria-hidden="true" /><h3>{label}</h3></article>)}</div>
        <aside className="landing-audience-note">
          <ShieldCheck aria-hidden="true" />
          <p>Các yếu tố trên không xác định chắc chắn một người sẽ mắc bệnh. Công cụ chỉ đưa ra ước tính tham khảo, không chẩn đoán; hãy trao đổi với nhân viên y tế về việc kiểm tra phù hợp.</p>
        </aside>
        <Link className="landing-btn landing-btn-primary landing-audience-cta" to="/register">Bắt đầu đánh giá <ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    ["Nhập thông tin cơ bản", "Tuổi, giới tính, chiều cao và cân nặng."],
    ["Trả lời khảo sát", "Thông tin lối sống và tình trạng sức khỏe."],
    ["Xem lại dữ liệu", "Kiểm tra thông tin trước khi đánh giá."],
    ["Nhận kết quả", "Xem mức ước tính cùng các yếu tố ảnh hưởng."],
  ] as const;
  return (
    <section className="landing-process" id="process" aria-labelledby="process-title">
      <div className="landing-container">
        <div className="landing-process-heading">
          <span className="landing-eyebrow">CÁCH HOẠT ĐỘNG</span>
          <h2 id="process-title">Quy trình rõ ràng trong 4 bước</h2>
          <p>Thực hiện lần lượt các bước để xem phần ước tính tham khảo và thông tin giải thích.</p>
        </div>
        <ol className="landing-process-grid">{steps.map(([title, text], index) => <li key={title}><div className="landing-process-number">{index + 1}</div><h3>{title}</h3><p>{text}</p></li>)}</ol>
        <div className="landing-process-action">
          <Link className="landing-btn landing-btn-primary" to="/register">Bắt đầu đánh giá <ArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

function TrustAndFaq() {
  const questions = [
    ["Công cụ này có thay thế bác sĩ không?", "Không. Ước tính tham khảo, không chẩn đoán và không thay thế tư vấn hoặc đánh giá của nhân viên y tế."],
    ["Dữ liệu sức khỏe của tôi được bảo mật thế nào?", "{{CẦN XÁC NHẬN: dữ liệu được thu thập, mục đích sử dụng, nơi và thời hạn lưu trữ, quyền truy cập, biện pháp bảo vệ và đầu mối liên hệ.}}"],
    ["Sử dụng DiaRisk VN có mất phí không?", "{{CẦN XÁC NHẬN: chính sách phí hiện hành, nội dung miễn phí/trả phí và các điều kiện áp dụng.}}"],
    ["Kết quả có chính xác không?", "{{CẦN XÁC NHẬN: kết quả đánh giá, phạm vi áp dụng, hạn chế và thông tin kiểm định/đánh giá mô hình. Không dùng phần trăm minh họa trên trang này làm độ chính xác của mô hình.}}"],
  ] as const;

  return (
    <section className="landing-section landing-trust-section" id="trust" aria-labelledby="trust-title">
      <div className="landing-container">
        <header className="landing-section-heading">
          <span className="landing-eyebrow">MINH BẠCH &amp; BẢO MẬT</span>
          <h2 id="trust-title">Độ tin cậy &amp; bảo mật</h2>
          <p>Thông tin về mô hình và cách xử lý dữ liệu cần rõ ràng để bạn hiểu giới hạn trước khi sử dụng.</p>
        </header>
        <div className="landing-trust-grid">
          <article>
            <ShieldCheck aria-hidden="true" />
            <h3>Minh bạch về mô hình</h3>
            <p>{"{{CẦN XÁC NHẬN: tình trạng đánh giá/kiểm định, phạm vi áp dụng và giới hạn của mô hình trước khi công bố.}}"}</p>
          </article>
          <article>
            <LockKeyhole aria-hidden="true" />
            <h3>Bảo vệ dữ liệu</h3>
            <p>{"{{CẦN XÁC NHẬN: chính sách bảo mật, loại dữ liệu xử lý, mục đích, thời hạn lưu trữ, quyền truy cập và biện pháp bảo vệ.}}"}</p>
          </article>
        </div>
        <div className="landing-faq" id="faq">
          <header className="landing-section-heading">
            <span className="landing-eyebrow">CÂU HỎI THƯỜNG GẶP</span>
            <h2>Cùng tìm hiểu trước khi bắt đầu</h2>
          </header>
          <div className="landing-faq-list">
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Benefits() {
  const benefits = [["Giải thích minh bạch", "Xem các yếu tố đóng góp bằng SHAP.", Activity], ["Theo dõi theo thời gian", "Lưu và xem lại lịch sử đánh giá cá nhân.", History], ["Ngôn ngữ dễ hiểu", "Thông tin được trình bày cho người không chuyên.", ClipboardCheck], ["Hỗ trợ tư vấn cộng đồng", "Cung cấp dữ liệu tham khảo cho cán bộ y tế.", Users], ["Bảo mật thông tin", "[BỔ SUNG] Cần mô tả chính sách bảo mật thật.", ShieldCheck]] as const;
  return (
    <section className="landing-section" aria-labelledby="benefits-title">
      <div className="landing-container"><div className="landing-section-heading"><span className="landing-eyebrow">LỢI ÍCH</span><h2 id="benefits-title">Thông tin rõ ràng, hỗ trợ chủ động</h2></div><div className="landing-benefit-grid">{benefits.map(([title, text, Icon]) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div></div>
    </section>
  );
}

export function Prevention() {
  const items = [["Vận động", "Duy trì hoạt động thể chất đều đặn theo khả năng và hướng dẫn sức khỏe công khai.", Bike], ["Dinh dưỡng", "Ưu tiên bữa ăn đa dạng, nhiều rau quả và hạn chế thực phẩm chứa đường ít dinh dưỡng.", Utensils], ["Cân nặng", "Theo dõi cân nặng và thảo luận mục tiêu phù hợp với nhân viên y tế.", Scale], ["Khám định kỳ", "Đặt lịch kiểm tra sức khỏe theo khuyến nghị của đơn vị y tế.", Stethoscope]] as const;
  return (
    <section className="landing-section" aria-labelledby="prevention-title">
      <div className="landing-container"><div className="landing-section-heading"><span className="landing-eyebrow">PHÒNG NGỪA</span><h2 id="prevention-title">Thói quen hỗ trợ sức khỏe lâu dài</h2><p>Nội dung tham khảo dựa trên khuyến nghị công khai của WHO và Bộ Y tế Việt Nam; nguồn cần được kiểm tra và cập nhật đầy đủ.</p></div><div className="landing-prevention-grid">{items.map(([title, text, Icon]) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div></div>
    </section>
  );
}

export function FinalCta() {
  return <section className="landing-final-cta" aria-label="Bắt đầu đánh giá"><div className="landing-container landing-final-cta-inner"><div><span>Bắt đầu chủ động</span><h2>Bạn đã sẵn sàng tìm hiểu nguy cơ của mình?</h2><p>Đăng ký hoặc đăng nhập để tiếp tục tới phần đánh giá.</p></div><Link className="landing-btn landing-btn-primary landing-btn-large" to="/register">Bắt đầu đánh giá <ArrowRight aria-hidden="true" /></Link></div></section>;
}

function MedicalNote() {
  return (
    <aside className="landing-medical-note" id="limitations" aria-labelledby="medical-note-title">
      <div className="landing-container">
        <ShieldCheck aria-hidden="true" />
        <div>
          <h2 id="medical-note-title">Lưu ý y tế</h2>
          <p>Công cụ chỉ đưa ra ước tính tham khảo, không chẩn đoán và không thay thế tư vấn hoặc đánh giá của nhân viên y tế. Mô hình dựa trên dữ liệu BRFSS tự khai báo và chưa được kiểm định lâm sàng tại Việt Nam. Nếu có triệu chứng hoặc lo ngại về sức khỏe, hãy liên hệ cơ sở y tế.</p>
        </div>
      </div>
    </aside>
  );
}

export function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-footer-main landing-container">
        <div className="landing-footer-about">
          <Link className="landing-brand" to="/"><Logo size={36} /><BrandName /></Link>
          <p>DiaRisk VN hỗ trợ tìm hiểu các yếu tố liên quan đến đái tháo đường và sàng lọc tham khảo để chủ động trao đổi với nhân viên y tế.</p>
          <div className="landing-footer-tags"><span>BRFSS Dataset</span><span>AI có giải thích · SHAP</span></div>
        </div>
        <div className="landing-footer-column landing-footer-explore">
          <h3>Khám phá</h3>
          <a href="#knowledge">Thông tin về đái tháo đường</a>
          <a href="#experience">Chế độ dành cho người dân</a>
          <a href="#experience">Chế độ dành cho cán bộ y tế</a>
          <a href="#process">Quy trình 4 bước</a>
          <a href="#trust">Độ tin cậy &amp; bảo mật</a>
          <a href="#faq">Câu hỏi thường gặp</a>
          <a href="#limitations">Miễn trừ trách nhiệm</a>
        </div>
        <div className="landing-footer-column landing-footer-access">
          <h3>Truy cập</h3>
          <Link to="/login">Đăng nhập hệ thống</Link>
          <Link to="/register">Đăng ký cá nhân</Link>
          <Link to="/login">Cán bộ y tế</Link>
        </div>
        <div className="landing-footer-system">
          <h3>Thông tin hệ thống</h3>
          <p><span className="landing-status-dot" aria-hidden="true" /><span>Phiên bản mô hình: <b>{"{{CẦN XÁC NHẬN: phiên bản đang triển khai}}"}</b></span></p>
          <p><span className="landing-status-dot landing-status-dot-green" aria-hidden="true" /><span>Trạng thái dịch vụ AI: <b>{"{{CẦN XÁC NHẬN: trạng thái vận hành}}"}</b></span></p>
          <p><span className="landing-status-dot" aria-hidden="true" /><span>Hỗ trợ kỹ thuật: <b>{"{{CẦN XÁC NHẬN: email hoặc kênh hỗ trợ}}"}</b></span></p>
        </div>
      </div>
      <div className="landing-footer-bottom landing-container"><span>© 2026 DiaRisk VN</span><div><a href="https://diabetesatlas.org/Data-by-Location/Global/" target="_blank" rel="noreferrer">IDF Atlas · Toàn cầu</a><a href="https://diabetesatlas.org/data-by-location/country/viet-nam/" target="_blank" rel="noreferrer">IDF Atlas · Việt Nam</a></div></div>
    </footer>
  );
}
