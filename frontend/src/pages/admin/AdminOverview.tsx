import { useCallback, useEffect, useState } from "react";
import {
  Activity, ArrowRight, ClipboardList, Clock3, FileSpreadsheet, Loader2, RefreshCw,
  ShieldCheck, UserRound, Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ApiError } from "../../services/api";
import { adminService } from "../../services/adminService";
import { mlService } from "../../services/mlService";
import type { AdminModelStatus, DashboardMetrics } from "../../types";

type AdminMetrics = Extract<DashboardMetrics, { role: "admin" }>;

const weekDays = [
  { day: 1, label: "CN" },
  { day: 2, label: "T2" },
  { day: 3, label: "T3" },
  { day: 4, label: "T4" },
  { day: 5, label: "T5" },
  { day: 6, label: "T6" },
  { day: 7, label: "T7" },
];

const riskLevels = [
  { key: "low", label: "Nguy cơ thấp", color: "#2563eb" },
  { key: "medium", label: "Nguy cơ trung bình", color: "#f59e0b" },
  { key: "high", label: "Nguy cơ cao", color: "#ef4444" },
] as const;

function getActivityBadge(actionType: string) {
  const action = actionType.toUpperCase();
  if (action.includes("LOGOUT")) return { label: "Đăng xuất", tone: "slate" };
  if (action.includes("LOGIN")) return { label: "Đăng nhập", tone: "blue" };
  if (action.includes("PREDICT")) return { label: "Dự đoán AI", tone: "teal" };
  return { label: actionType.replaceAll("_", " "), tone: "amber" };
}

function getInitials(name?: string) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (!parts.length) return "HT";
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`.toLocaleUpperCase("vi-VN");
}

function relativeTime(value: string) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "Không rõ thời gian";
  const elapsed = Math.max(0, Date.now() - timestamp);
  if (elapsed < 60_000) return "Vừa xong";
  if (elapsed < 3_600_000) return `${Math.floor(elapsed / 60_000)} phút trước`;
  if (elapsed < 86_400_000) return `${Math.floor(elapsed / 3_600_000)} giờ trước`;
  return `${Math.floor(elapsed / 86_400_000)} ngày trước`;
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export default function AdminOverview() {
  const [days, setDays] = useState(7);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [modelStatus, setModelStatus] = useState<AdminModelStatus | null>(null);
  const [metricsError, setMetricsError] = useState("");
  const [modelStatusError, setModelStatusError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setMetricsError("");
    setModelStatusError("");
    const [metricsResult, modelResult] = await Promise.allSettled([
      mlService.dashboardMetrics(days),
      adminService.modelStatus(),
    ]);

    if (metricsResult.status === "fulfilled" && metricsResult.value.role === "admin") {
      setMetrics(metricsResult.value);
    } else {
      setMetricsError(metricsResult.status === "rejected"
        ? errorMessage(metricsResult.reason, "Không tải được số liệu tổng quan.")
        : "Không nhận được dữ liệu tổng quan dành cho quản trị viên.");
    }

    if (modelResult.status === "fulfilled") {
      setModelStatus(modelResult.value);
    } else {
      setModelStatus(null);
      setModelStatusError(errorMessage(modelResult.reason, "Không thể kiểm tra kết nối tới mô hình AI."));
    }
    setLoading(false);
  }, [days]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const totalAccounts = metrics?.stats.totalAccounts ?? 0;
  const roleSegments = metrics ? [
    { key: "user", label: "Người dùng phổ thông", count: metrics.roles.user, color: "#2563eb" },
    { key: "doctor", label: "Cán bộ y tế", count: metrics.roles.doctor, color: "#0f766e" },
    { key: "admin", label: "Quản trị viên", count: metrics.roles.admin, color: "#f59e0b" },
  ] : [];
  let roleOffset = 0;
  const roleDonut = totalAccounts
    ? roleSegments.map(({ count, color }) => {
      const start = roleOffset;
      roleOffset += (count / totalAccounts) * 100;
      return `${color} ${start}% ${roleOffset}%`;
    }).join(", ")
    : "#e2e8f0 0% 100%";
  const maxActivity = Math.max(
    1,
    ...(metrics?.activityTrend.map((day) => day.low + day.medium + day.high) ?? []),
  );

  const kpis = metrics ? [
    {
      label: "Tổng tài khoản",
      value: metrics.stats.totalAccounts,
      badge: "Toàn hệ thống",
      note: "Gồm người dùng, cán bộ y tế và quản trị viên",
      icon: Users,
      tone: "blue",
    },
    {
      label: "Cán bộ y tế",
      value: metrics.roles.doctor,
      badge: "Nhân lực y tế",
      note: `${totalAccounts ? ((metrics.roles.doctor / totalAccounts) * 100).toFixed(1) : "0.0"}% tổng tài khoản`,
      icon: UserRound,
      tone: "teal",
    },
    {
      label: "Biểu mẫu Excel",
      value: metrics.stats.templates,
      badge: "Tệp mẫu",
      note: "Biểu mẫu được lưu trong hệ thống",
      icon: FileSpreadsheet,
      tone: "amber",
    },
    {
      label: "Hoạt động hệ thống",
      value: metrics.stats.totalLogs,
      badge: "Nhật ký kiểm toán",
      note: "Tổng bản ghi hoạt động đã lưu",
      icon: ClipboardList,
      tone: "violet",
    },
  ] : [];

  return (
    <div className="admin-overview">
      <header className="admin-topbar">
        <div className="admin-page-heading">
          <div className="admin-breadcrumb" aria-label="Breadcrumb">
            <span>Quản trị hệ thống</span><span aria-hidden="true">/</span><strong>Tổng quan</strong>
          </div>
          <h1>Tổng quan hệ thống</h1>
          <p>Theo dõi tài khoản, hoạt động và hiệu suất mô hình AI.</p>
        </div>
        <div className="admin-toolbar">
          <div
            className={`admin-model-status${modelStatus?.status === "healthy" ? " is-healthy" : modelStatus ? " is-unavailable" : ""}`}
            title={modelStatusError || undefined}
            role="status"
          >
            <span aria-hidden="true" />
            {modelStatus
              ? `Mô hình AI: ${modelStatus.status === "healthy" ? "Hoạt động tốt" : "Không khả dụng"}`
              : modelStatusError ? "Mô hình AI: Chưa kết nối" : "Đang kiểm tra mô hình AI"}
          </div>
          <label className="admin-range-control">
            <Clock3 aria-hidden="true" />
            <span className="sr-only">Khoảng thời gian thống kê</span>
            <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
              <option value={7}>7 ngày qua</option>
              <option value={30}>30 ngày qua</option>
              <option value={90}>90 ngày qua</option>
            </select>
          </label>
          <button type="button" className="admin-refresh-button" onClick={() => void refresh()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={loading ? "is-spinning" : ""} />
            <span>Làm mới dữ liệu</span>
          </button>
        </div>
      </header>

      {metricsError && <p className="admin-dashboard-error" role="alert">{metricsError}</p>}

      <section className="admin-kpi-grid" aria-label="Chỉ số hệ thống">
        {kpis.length ? kpis.map(({ label, value, badge, note, icon: Icon, tone }) => (
          <article className="admin-kpi-card" key={label}>
            <div className="admin-kpi-top">
              <div>
                <p className="admin-kpi-label">{label}</p>
                <strong className="admin-kpi-value">{value.toLocaleString("vi-VN")}</strong>
              </div>
              <span className={`admin-kpi-icon is-${tone}`}><Icon aria-hidden="true" /></span>
            </div>
            <span className="admin-kpi-badge">{badge}</span>
            <p className="admin-kpi-note">{note}</p>
          </article>
        )) : (
          <div className="admin-kpi-loading" role="status">
            {loading ? <><Loader2 aria-hidden="true" /> Đang tải chỉ số...</> : "Chưa có dữ liệu chỉ số."}
          </div>
        )}
      </section>

      {metrics && (
        <section className="admin-bento-grid" aria-label="Phân tích hệ thống">
          <article className="admin-panel admin-role-panel">
            <div className="admin-panel-heading">
              <div><span>PHÂN BỐ TÀI KHOẢN</span><h2>Vai trò trong hệ thống</h2></div>
              <Users aria-hidden="true" />
            </div>
            <div className="admin-role-donut" role="img" aria-label={`Phân bố ${totalAccounts} tài khoản theo vai trò`} style={{ background: `conic-gradient(${roleDonut})` }}>
              <div><span>Tổng tài khoản</span><strong>{totalAccounts.toLocaleString("vi-VN")}</strong></div>
            </div>
            <div className="admin-role-legend">
              {roleSegments.map(({ key, label, count, color }) => {
                const percent = totalAccounts ? (count / totalAccounts) * 100 : 0;
                return (
                  <div className="admin-role-row" key={key}>
                    <div className="admin-role-row-heading">
                      <span><i style={{ background: color }} />{label}</span>
                      <strong>{percent.toFixed(1)}%</strong>
                    </div>
                    <div className="admin-role-progress" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${percent}%`, background: color }} />
                    </div>
                    <small>{count.toLocaleString("vi-VN")} tài khoản</small>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="admin-panel admin-trend-panel">
            <div className="admin-panel-heading">
              <div><span>HIỆU SUẤT MÔ HÌNH AI</span><h2>Lượt đánh giá nguy cơ</h2></div>
              <Activity aria-hidden="true" />
            </div>
            <p className="admin-panel-caption">Phân loại kết quả theo thứ trong {days} ngày qua</p>
            <div className="admin-week-chart" role="img" aria-label={`Lượt đánh giá nguy cơ trong ${days} ngày qua`}>
              {weekDays.map(({ day, label }) => {
                const counts = metrics.activityTrend.find((item) => item.weekday === day)
                  ?? { low: 0, medium: 0, high: 0 };
                const total = counts.low + counts.medium + counts.high;
                return (
                  <div className="admin-week-column" key={day} title={`${label}: ${total} lượt đánh giá`}>
                    <span className="admin-week-count">{total}</span>
                    <div className="admin-week-bar-track">
                      <div className="admin-week-stack" style={{ height: `${total ? Math.max(8, (total / maxActivity) * 100) : 0}%` }}>
                        {riskLevels.map(({ key, label: riskLabel, color }) => (
                          <span
                            key={key}
                            title={`${riskLabel}: ${counts[key]}`}
                            style={{ height: `${total ? (counts[key] / total) * 100 : 0}%`, background: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="admin-week-label">{label}</span>
                  </div>
                );
              })}
            </div>
            <div className="admin-risk-legend" aria-label="Chú giải mức nguy cơ">
              {riskLevels.map(({ key, label, color }) => (
                <span key={key}><i style={{ background: color }} />{label}</span>
              ))}
            </div>
            {!metrics.activityTrend.some((day) => day.low + day.medium + day.high > 0) && (
              <p className="admin-chart-empty">Chưa có lượt đánh giá trong khoảng thời gian này.</p>
            )}
          </article>

          <article className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div><span>NHẬT KÝ GẦN ĐÂY</span><h2>Hoạt động hệ thống</h2></div>
              <Link to="/admin/logs" aria-label="Mở toàn bộ nhật ký"><ArrowRight aria-hidden="true" /></Link>
            </div>
            {metrics.recent.length ? (
              <ol className="admin-activity-timeline">
                {metrics.recent.map((item, index) => {
                  const badge = getActivityBadge(item.actionType);
                  return (
                    <li key={item.logId}>
                      <span className={`admin-activity-avatar is-tone-${index % 4}`}>{getInitials(item.userName)}</span>
                      <div className="admin-activity-content">
                        <div className="admin-activity-meta">
                          <strong>{item.userName || "Tài khoản hệ thống"}</strong>
                          <time dateTime={item.createdAt}>{relativeTime(item.createdAt)}</time>
                        </div>
                        <div className="admin-activity-detail">
                          <span className={`admin-action-badge is-${badge.tone}`}>{badge.label}</span>
                          <span className="admin-activity-description">{item.description || item.actionType}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="admin-timeline-empty">{loading ? "Đang tải hoạt động..." : "Chưa có hoạt động được ghi nhận."}</p>
            )}
          </article>
        </section>
      )}

      <section className="admin-quick-actions" aria-label="Tác vụ quản trị nhanh">
        <Link to="/admin/accounts">
          <span className="admin-action-icon"><Users aria-hidden="true" /></span>
          <span className="admin-action-copy"><strong>Tài khoản &amp; phân quyền</strong><small>Quản lý vai trò và quyền truy cập.</small></span>
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link to="/admin/templates">
          <span className="admin-action-icon"><FileSpreadsheet aria-hidden="true" /></span>
          <span className="admin-action-copy"><strong>Quản lý biểu mẫu Excel</strong><small>Cập nhật và quản lý tệp mẫu.</small></span>
          <ArrowRight aria-hidden="true" />
        </Link>
        <Link to="/admin/logs">
          <span className="admin-action-icon"><ShieldCheck aria-hidden="true" /></span>
          <span className="admin-action-copy"><strong>Nhật ký &amp; Kiểm toán</strong><small>Tra cứu hoạt động toàn hệ thống.</small></span>
          <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
