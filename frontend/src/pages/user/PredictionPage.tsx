import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Activity, AlertTriangle, ClipboardCheck, CircleAlert, Gauge, Info, Loader2, Plus } from "lucide-react";
import Header from "../../components/Header";
import { Modal } from "../../components/Modal";
import { PredictionLoadingView, PredictionResultView } from "../../components/PredictionPresentation";
import { FEATURE_FIELDS, FEATURE_GROUPS, FEATURE_HINTS, FEATURE_LABELS, MAX_MISSING_BY_MODE, type FeatureField, type FeatureOption } from "../../config/features";
import { ApiError } from "../../services/api";
import { mlService } from "../../services/mlService";
import { useAuth } from "../../context/AuthContext";
import type { Gender, Patient, PatientInfo, PredictionMode, PredictionResult } from "../../types";
import { formatBirthdateInput, formatDateOfBirth, localISODate, parseDateOfBirth } from "../../utils/validators";
import "../../dashboard.css";

const REQUIRED = ["age", "sex", "bmi"];

/** Các câu được tự điền theo cách bộ dữ liệu BRFSS và notebook xử lý. */
function lockedFields(mode: PredictionMode, features: Record<string, number | string>): Record<string, string> {
  const locked: Record<string, string> = {};
  if (mode !== "clinical") return locked;
  // BPMEDS chỉ được hỏi người có huyết áp cao; notebook gán 0 khi không có huyết áp cao.
  if (features.high_bp === 0) locked.bp_meds = "Tự động là Không vì chưa có huyết áp cao";
  // _MICHD gồm cả nhồi máu cơ tim, nên đã nhồi máu thì chắc chắn là Có.
  if (features.heart_attack === 1) locked.heart_disease = "Tự động là Có vì đã từng nhồi máu cơ tim";
  return locked;
}

/** Giá trị thực sự gửi đi sau khi áp dụng các câu tự điền. */
function applyRules(mode: PredictionMode, features: Record<string, number | string>): Record<string, number | string> {
  const next = { ...features };
  const locked = lockedFields(mode, features);
  if (locked.bp_meds) next.bp_meds = 0;
  if (locked.heart_disease) next.heart_disease = 1;
  return next;
}

const initialFeatures = (mode: PredictionMode) => Object.fromEntries(
  FEATURE_FIELDS[mode].map((field) => [field.name, field.defaultValue ?? ""]),
);

type BmiTone = "empty" | "under" | "normal" | "over" | "obese";

function bmiCategory(bmi: number | null): { tone: BmiTone; label: string } {
  if (bmi === null) return { tone: "empty", label: "Nhập chiều cao và cân nặng để tính" };
  if (bmi < 18.5) return { tone: "under", label: "Thiếu cân" };
  if (bmi < 23) return { tone: "normal", label: "Bình thường" };
  if (bmi < 25) return { tone: "over", label: "Thừa cân" };
  return { tone: "obese", label: "Béo phì" };
}

function ageFromBirthdate(value: string): number | null {
  const isoDate = parseDateOfBirth(value);
  if (!isoDate) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  const birthdate = new Date(0);
  birthdate.setFullYear(year, month - 1, day);
  if (
    birthdate.getFullYear() !== year
    || birthdate.getMonth() !== month - 1
    || birthdate.getDate() !== day
    || isoDate > localISODate()
  ) return null;

  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() < month - 1 || (today.getMonth() === month - 1 && today.getDate() < day)) age -= 1;
  return age;
}

function earliestPatientBirthdate(): string {
  const now = new Date();
  const year = now.getFullYear() - 120;
  const month = now.getMonth();
  const day = Math.min(now.getDate(), new Date(year, month + 1, 0).getDate());
  return localISODate(new Date(year, month, day));
}

function patientBirthdateError(value: string): string {
  if (!value) return "Vui lòng nhập ngày sinh.";
  if (!parseDateOfBirth(value)) return "Ngày sinh không hợp lệ.";
  const age = ageFromBirthdate(value);
  if (age === null) return "Ngày sinh không được ở tương lai.";
  if (age > 120) return "Năm sinh phải nằm trong khoảng 120 năm trở lại đây.";
  return "";
}

function patientPhoneError(value: string): string {
  if (!value.trim()) return "Vui lòng nhập số điện thoại.";
  if (!/^0\d{9}$/.test(value)) return "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.";
  return "";
}

function Field({ id, label, className, children }: { id?: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      {id ? <label className="dg-label" htmlFor={id}>{label}</label> : <span className="dg-label">{label}</span>}
      {children}
    </div>
  );
}

function Row({ label, hint, labelFor, control, children }: {
  label: string;
  hint?: string;
  labelFor?: string;
  control: "seg" | "select" | "num";
  children: ReactNode;
}) {
  return (
    <div className="dg-row">
      <div className="dg-row-text">
        {labelFor
          ? <label className="dg-row-label" htmlFor={labelFor}>{label}</label>
          : <span className="dg-row-label">{label}</span>}
        {hint && <p className="dg-row-hint">{hint}</p>}
      </div>
      <div className={`dg-row-control dg-row-control--${control}`}>{children}</div>
    </div>
  );
}

function Segmented({ label, options, value, onChange, disabled = false }: {
  label: string;
  options: FeatureOption[];
  value: string | number;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="dg-seg" role="group" aria-label={label}>
      {options.map((option) => {
        const on = String(value) === String(option.value);
        return (
          <button key={String(option.value)} type="button" aria-pressed={on} disabled={disabled}
            className={on
              ? option.value === ""
                ? option.label === "Bỏ qua" ? "is-on is-skip" : "is-on is-placeholder"
                : "is-on"
              : undefined}
            onClick={() => onChange(String(option.value))}>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Section({ step, title, hint, children }: { step?: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section>
      <div className="dg-sec-head">
        {step !== undefined && <span className="dg-step">{step}</span>}
        <div>
          <h2>{title}</h2>
          {hint && <p>{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

interface HealthPredictProps {
  mode: PredictionMode;
  target: "self" | "patient";
  hideHeader?: boolean;
  patientDraft?: PatientPredictionDraft;
  onPatientDraftChange?: (draft: PatientPredictionDraft) => void;
}

export interface PatientPredictionDraft {
  features: Record<string, number | string>;
  height: string;
  weight: string;
  patientName: string;
  patientCode: string;
  patientBirthdate: string;
  patientGender: Gender | "";
  patientPhone: string;
  selectedPatientId: string;
}

const emptyPatientDraft = (): PatientPredictionDraft => ({
  features: {},
  height: "",
  weight: "",
  patientName: "",
  patientCode: "",
  patientBirthdate: "",
  patientGender: "",
  patientPhone: "",
  selectedPatientId: "",
});

export default function HealthPredict({
  mode,
  target,
  hideHeader = false,
  patientDraft,
  onPatientDraftChange,
}: HealthPredictProps) {
  const { user } = useAuth();
  const [localDraft, setLocalDraft] = useState<PatientPredictionDraft>(emptyPatientDraft);
  const draft = patientDraft ?? localDraft;
  const features = useMemo(() => ({ ...initialFeatures(mode), ...draft.features }), [mode, draft.features]);
  const height = draft.height;
  const weight = draft.weight;
  const patientName = draft.patientName;
  const patientCode = draft.patientCode;
  const patientBirthdate = draft.patientBirthdate;
  const patientGender = draft.patientGender;
  const patientPhone = draft.patientPhone;
  const selectedPatientId = draft.selectedPatientId;
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [existingPatients, setExistingPatients] = useState<Patient[]>([]);
  const [patientProfileMode, setPatientProfileMode] = useState<"new" | "existing">("new");
  const [generatedPatientCode, setGeneratedPatientCode] = useState("");
  const [patientCodeLoading, setPatientCodeLoading] = useState(false);
  const [patientCodeError, setPatientCodeError] = useState("");
  const [patientCodeRequest, setPatientCodeRequest] = useState(0);
  const [patientLoadError, setPatientLoadError] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [patientOptionsOpen, setPatientOptionsOpen] = useState(false);
  const [patientPrefillBusy, setPatientPrefillBusy] = useState(false);
  const [patientCreateBusy, setPatientCreateBusy] = useState(false);
  const [patientBirthdateTouched, setPatientBirthdateTouched] = useState(false);
  const [patientPhoneTouched, setPatientPhoneTouched] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [wizardStep, setWizardStep] = useState(0);
  const [hasStartedInput, setHasStartedInput] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  function updateDraft(patch: Partial<PatientPredictionDraft>) {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setLocalDraft(next);
    onPatientDraftChange?.(next);
  }

  useEffect(() => {
    if (target === "self") {
      setLocalDraft((previous) => ({
        ...previous,
        features: {
          ...initialFeatures(mode),
          ...(user?.gender ? { sex: user.gender === "male" ? "Male" : "Female" } : {}),
        },
        patientBirthdate: formatDateOfBirth(user?.birthdate),
        patientGender: user?.gender ?? "",
      }));
    }
    setResult(null);
    setWizardStep(0);
    setHasStartedInput(false);
  }, [mode, target, user?.birthdate, user?.gender]);

  useEffect(() => {
    if (target !== "patient" || selectedPatientId) return;
    if (!patientSearch.trim()) {
      setExistingPatients([]);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      setPatientLoadError("");
      setExistingPatients([]);
      mlService.patients({ q: patientSearch.trim(), pageSize: 100 })
        .then((response) => { if (active) setExistingPatients(response.items); })
        .catch((cause: unknown) => {
          if (active) setPatientLoadError(cause instanceof ApiError ? cause.message : "Không tải được hồ sơ bệnh nhân.");
        });
    }, patientSearch.trim() ? 250 : 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [target, patientSearch, selectedPatientId]);

  useEffect(() => {
    if (target !== "patient" || patientProfileMode !== "new" || selectedPatientId) {
      setPatientCodeLoading(false);
      return;
    }
    let active = true;
    setPatientCodeError("");
    setPatientCodeLoading(true);
    mlService.generatePatientCode()
      .then(({ patientCode: code }) => {
        if (active) setGeneratedPatientCode(code);
      })
      .catch((cause: unknown) => {
        if (active) setPatientCodeError(cause instanceof ApiError ? cause.message : "Không thể cấp mã bệnh nhân.");
      })
      .finally(() => {
        if (active) setPatientCodeLoading(false);
      });
    return () => { active = false; };
  }, [target, patientProfileMode, selectedPatientId, patientCodeRequest]);

  const bmi = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    if (selectedPatientId && (!h || !w)) {
      const stored = Number(features.bmi);
      return Number.isFinite(stored) && stored >= 10 && stored <= 100
        ? Math.round(stored * 10) / 10
        : null;
    }
    if (!height || !weight || !(h > 0) || !(w > 0)) return null;
    const value = Math.round((w / ((h / 100) ** 2)) * 10) / 10;
    return value >= 10 && value <= 100 ? value : null;
  }, [height, weight, selectedPatientId, features.bmi]);
  const bmiOutOfRange = Boolean(height && weight) && bmi === null;
  const category = bmiCategory(bmi);
  const age = ageFromBirthdate(patientBirthdate);
  const ageInModelRange = age !== null && age >= 18 && age <= 120;
  const selectedPatient = existingPatients.find((patient) => patient.patientId === selectedPatientId);

  async function choosePatient(patient: Patient | null) {
    setHasStartedInput(true);
    setPatientOptionsOpen(false);
    setPatientBirthdateTouched(false);
    setPatientPhoneTouched(false);
    if (!patient) {
      setPatientProfileMode("new");
      setPatientSearch("");
      setGeneratedPatientCode("");
      setPatientCodeError("");
      updateDraft({
        selectedPatientId: "",
        patientName: "",
        patientCode: "",
        patientBirthdate: "",
        patientGender: "",
        patientPhone: "",
        features: initialFeatures(mode),
        height: "",
        weight: "",
      });
      return;
    }

    setPatientProfileMode("existing");
    setGeneratedPatientCode("");
    setPatientCodeError("");
    setPatientSearch(`${patient.patientCode} · ${patient.fullName}`);
    setPatientPrefillBusy(true);
    try {
      const detail = await mlService.patientDetail(patient.patientId);
      updateDraft({
        selectedPatientId: detail.patientId,
        patientName: detail.fullName,
        patientCode: detail.patientCode,
        patientBirthdate: formatDateOfBirth(detail.birthdate),
        patientGender: detail.gender ?? "",
        patientPhone: detail.phone ?? "",
        features: { ...initialFeatures(mode), ...(detail.healthByMode?.[mode] ?? {}) },
        height: "",
        weight: "",
      });
      setExistingPatients((previous) => [
        detail,
        ...previous.filter((item) => item.patientId !== detail.patientId),
      ]);
      setPatientLoadError("");
    } catch (cause) {
      updateDraft({
        selectedPatientId: patient.patientId,
        patientName: patient.fullName,
        patientCode: patient.patientCode,
        patientBirthdate: formatDateOfBirth(patient.birthdate),
        patientGender: patient.gender ?? "",
        patientPhone: patient.phone ?? "",
      });
      setPatientLoadError(cause instanceof ApiError ? cause.message : "Không tải được dữ liệu chi tiết hồ sơ.");
    } finally {
      setPatientPrefillBusy(false);
    }
  }

  function startNewPatient() {
    setPatientProfileMode("new");
    setPatientOptionsOpen(false);
    setPatientSearch("");
    setPatientLoadError("");
    setPatientCodeError("");
    setError("");
    setPatientBirthdateTouched(false);
    setPatientPhoneTouched(false);
    updateDraft({
      selectedPatientId: "",
      patientName: "",
      patientCode: "",
      patientBirthdate: "",
      patientGender: "",
      patientPhone: "",
      features: initialFeatures(mode),
      height: "",
      weight: "",
    });
    setGeneratedPatientCode("");
    setPatientCodeRequest((value) => value + 1);
  }

  async function continueFromPatientStep() {
    setError("");
    if (patientProfileMode === "existing" && !selectedPatientId) {
      setError("Vui lòng chọn hồ sơ bệnh nhân hoặc chọn Tạo hồ sơ mới.");
      return;
    }
    if (selectedPatientId) {
      const selectedAge = ageFromBirthdate(patientBirthdate);
      if (selectedAge === null || selectedAge > 120 || !patientGender) {
        setError("Hồ sơ đã chọn thiếu ngày sinh hợp lệ (0–120 tuổi) hoặc giới tính.");
        return;
      }
      setWizardStep(1);
      return;
    }
    if (patientName.trim().length < 2) {
      setError("Vui lòng nhập họ tên bệnh nhân hợp lệ.");
      return;
    }
    setPatientBirthdateTouched(true);
    setPatientPhoneTouched(true);
    const birthdateError = patientBirthdateError(patientBirthdate);
    if (birthdateError) {
      setError(birthdateError);
      return;
    }
    const birthdate = parseDateOfBirth(patientBirthdate);
    if (!birthdate) {
      setError("Ngày sinh không hợp lệ.");
      return;
    }
    if (!patientGender) {
      setError("Vui lòng chọn giới tính bệnh nhân.");
      return;
    }
    const phoneError = patientPhoneError(patientPhone);
    if (phoneError) {
      setError(phoneError);
      return;
    }
    if (!generatedPatientCode) {
      setError(patientCodeError || "Chưa cấp được mã bệnh nhân. Vui lòng thử cấp lại.");
      return;
    }

    setPatientCreateBusy(true);
    try {
      const patient = await mlService.createPatient({
        fullName: patientName.trim(),
        birthdate,
        gender: patientGender,
        phone: patientPhone,
        patientCode: generatedPatientCode,
      });
      setExistingPatients((previous) => [
        patient,
        ...previous.filter((item) => item.patientId !== patient.patientId),
      ]);
      updateDraft({
        selectedPatientId: patient.patientId,
        patientCode: patient.patientCode,
      });
      setGeneratedPatientCode(patient.patientCode);
      setPatientSearch(`${patient.patientCode} · ${patient.fullName}`);
      setWizardStep(1);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Không thể tạo hồ sơ bệnh nhân.");
    } finally {
      setPatientCreateBusy(false);
    }
  }

  const effective = useMemo(() => applyRules(mode, features), [mode, features]);
  const locked = useMemo(() => lockedFields(mode, features), [mode, features]);
  const isBlank = (field: FeatureField) => effective[field.name] === "" || effective[field.name] === undefined;
  const optionalFields = FEATURE_FIELDS[mode].filter((field) => !REQUIRED.includes(field.name));
  const missingOptional = optionalFields.filter(isBlank).length;
  const maxMissing = MAX_MISSING_BY_MODE[mode];
  const tooManyMissing = missingOptional > maxMissing;
  const missingToAnswer = Math.max(0, missingOptional - maxMissing);
  const missingMessage = `Bạn đang bỏ trống ${missingOptional} câu. Ở chế độ này, bạn chỉ được bỏ trống tối đa ${maxMissing} câu. Vui lòng trả lời thêm ít nhất ${missingToAnswer} câu để tiếp tục.`;

  function setFeature(name: string, value: string) {
    const field = FEATURE_FIELDS[mode].find((item) => item.name === name);
    if (!field) return;
    setHasStartedInput(true);
    if (field.kind === "number") {
      updateDraft({ features: { ...features, [name]: value === "" ? "" : Number(value) } });
      return;
    }
    const selected = field.options?.find((option) => String(option.value) === value)?.value ?? value;
    updateDraft({ features: { ...features, [name]: selected } });
  }

  function reset() {
    setHasStartedInput(false);
    setPatientProfileMode("new");
    updateDraft({
      features: initialFeatures(mode),
      height: "",
      weight: "",
      patientName: "",
      patientCode: "",
      patientBirthdate: "",
      patientGender: "",
      patientPhone: "",
      selectedPatientId: "",
    });
    setPatientSearch("");
    setPatientOptionsOpen(false);
    setPatientLoadError("");
    setGeneratedPatientCode("");
    setPatientCodeError("");
    setPatientCodeRequest((value) => value + 1);
    setPatientBirthdateTouched(false);
    setPatientPhoneTouched(false);
    setResult(null);
    setError("");
  }

  async function downloadResult() {
    if (!result) return;
    setDownloadBusy(true);
    setDownloadError("");
    try {
      await mlService.downloadPredictionPdf(result.predictionId);
    } catch (cause) {
      setDownloadError(cause instanceof ApiError ? cause.message : "Không thể tải tệp PDF.");
    } finally {
      setDownloadBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (age === null) {
      setError("Vui lòng nhập ngày sinh hợp lệ để hệ thống tự tính tuổi.");
      return;
    }
    if (!ageInModelRange) {
      setError("Tuổi tính từ ngày sinh phải nằm trong khoảng 18 – 120 tuổi.");
      return;
    }
    const modelSex = target === "patient"
      ? patientGender === "male" ? "Male" : patientGender === "female" ? "Female" : ""
      : features.sex;
    if (modelSex === "" || modelSex === undefined) {
      setError("Vui lòng chọn giới tính Nam hoặc Nữ trước khi tiếp tục.");
      return;
    }
    if (bmi === null) {
      setError("Vui lòng nhập chiều cao và cân nặng hợp lệ để tính BMI.");
      return;
    }
    if (tooManyMissing) {
      setError(missingMessage);
      return;
    }
    const patientBirthdateIso = parseDateOfBirth(patientBirthdate);
    const patient: PatientInfo | { patientId: string } | undefined = target !== "patient"
      ? undefined
      : selectedPatientId
        ? { patientId: selectedPatientId }
        : {
          fullName: patientName.trim(),
          ...(patientCode.trim() ? { patientCode: patientCode.trim() } : {}),
          ...(patientBirthdateIso ? { birthdate: patientBirthdateIso } : {}),
          ...(patientGender ? { gender: patientGender } : {}),
          ...(patientPhone.trim() ? { phone: patientPhone.trim() } : {}),
        };
    if (target === "patient" && !selectedPatientId && patientName.trim().length < 2) {
      setError("Vui lòng chọn hồ sơ bệnh nhân hoặc nhập họ tên hợp lệ.");
      return;
    }

    setBusy(true);
    try {
      setResult(await mlService.predict({
        mode,
        target,
        patient,
        features: { ...effective, age, sex: modelSex, bmi },
      }));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Không thể thực hiện dự đoán, vui lòng thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  function renderRow(field: FeatureField) {
    const id = `feature-${field.name}`;
    const label = FEATURE_LABELS[field.name];
    const hint = FEATURE_HINTS[field.name];
    const value = effective[field.name] ?? "";
    const lockedNote = locked[field.name];

    if (field.kind === "binary") {
      return (
        <Row key={field.name} label={label} hint={lockedNote ?? hint} control="seg">
          <Segmented label={label} options={[...(field.options ?? []), { value: "", label: "Bỏ qua" }]} value={value}
            disabled={Boolean(lockedNote)} onChange={(next) => setFeature(field.name, next)} />
        </Row>
      );
    }
    if (field.kind === "select") {
      return (
        <Row key={field.name} label={label} hint={hint} labelFor={id} control="select">
          <select id={id} className="dg-input" value={String(value)} onChange={(event) => setFeature(field.name, event.target.value)}>
            <option value="">Chọn hoặc bỏ qua</option>
            {field.options?.map((option) => <option key={String(option.value)} value={String(option.value)}>{option.label}</option>)}
          </select>
        </Row>
      );
    }
    return (
      <Row key={field.name} label={label} hint={hint} labelFor={id} control="num">
        <div className="dg-unit">
          <input id={id} className="dg-input" type="number" inputMode="numeric" step={field.step} min={field.min} max={field.max}
            placeholder="Ví dụ: 5" value={value} onChange={(event) => setFeature(field.name, event.target.value)} />
          {field.unit && <span>{field.unit}</span>}
        </div>
      </Row>
    );
  }

  const title = target === "self"
    ? "Tự đánh giá nguy cơ sức khỏe"
    : mode === "clinical" ? "Dự đoán cho bệnh nhân – Chế độ lâm sàng" : "Dự đoán cho bệnh nhân – Chế độ phi lâm sàng";
  const pageTitle = busy
    ? "Đang dự đoán..."
    : result ? "Kết quả phân tích nguy cơ đái tháo đường" : title;
  const pageSubtitle = busy
    ? "Mô hình đang xử lý thông tin khảo sát."
    : result ? "Kết quả sàng lọc dựa trên dữ liệu đã cung cấp." : "Nhập thông tin khảo sát để ước tính kết quả từ mô hình phân tích và lưu vào hồ sơ.";

  const visibleGroups = FEATURE_GROUPS.filter((group) => !group.clinicalOnly || mode === "clinical");
  const sexField = FEATURE_FIELDS[mode].find((field) => field.name === "sex");
  const bmiText = bmi !== null ? bmi.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null;
  const bmiGaugePosition = bmi === null ? null : Math.max(0, Math.min(100, ((bmi - 15) / 20) * 100));
  const genderLabel = target === "patient"
    ? patientGender === "male" ? "Nam" : patientGender === "female" ? "Nữ" : "—"
    : sexField?.options?.find((option) => String(option.value) === String(features.sex))?.label ?? "—";
  const groupStepOffset = target === "patient" ? 1 : 0;
  const wizardSteps = [
    ...(target === "patient" ? ["Hồ sơ bệnh nhân"] : []),
    ...visibleGroups.map((group) => group.title),
    "Xem lại",
  ];
  const completedSteps = wizardStep;

  return (
    <div>
      {!hideHeader && (
        <Header
          title={pageTitle}
          subtitle={pageSubtitle}
          showBrand={false}
          actions={result ? undefined : (
            <button type="button" className="dg-guide-button" onClick={() => setGuideOpen(true)}>
              <Info aria-hidden="true" /> Hướng dẫn đo chỉ số
            </button>
          )}
        />
      )}
      {hideHeader && !result && !busy && (
        <div className="dg-guide-inline">
          <button type="button" className="dg-guide-button" onClick={() => setGuideOpen(true)}>
            <Info aria-hidden="true" /> Hướng dẫn đo chỉ số
          </button>
        </div>
      )}
      <div className="dg-stack">
        {busy ? (
          <PredictionLoadingView mode={mode} />
        ) : result ? (
          <PredictionResultView result={result} onReset={() => setResult(null)}
            onDownload={() => void downloadResult()} downloadBusy={downloadBusy} downloadError={downloadError} />
        ) : (
          <>
            <section className="dg-predict-hero" aria-label="Giới thiệu công cụ sàng lọc">
              <div className="dg-hero-copy">
                <span className="dg-hero-badge"><i /> Công cụ sàng lọc sớm <b>•</b> Miễn phí &amp; Bảo mật</span>
                <h2>Hiểu rõ nguy cơ sức khỏe của bạn chỉ trong 2 phút</h2>
                <p>Hệ thống phân tích đa biến dựa trên các chỉ số nhân trắc học và thói quen sinh hoạt nhằm đưa ra cảnh báo sớm nguy cơ đái tháo đường.</p>
              </div>
              <div className="dg-hero-illustration" aria-hidden="true">
                <div className="dg-hero-document">
                  <ClipboardCheck />
                  <Activity />
                </div>
                <span><Plus /></span>
              </div>
            </section>
            <div className="dg-predict-disclaimer" role="note">
              <Info aria-hidden="true" />
              <span><strong>Lưu ý chuyên môn:</strong> Mô hình được huấn luyện trên dữ liệu dịch tễ học BRFSS, chưa kiểm định lâm sàng tại Việt Nam. Kết quả chỉ mang tính chất tham khảo sàng lọc, không thay thế chẩn đoán của bác sĩ.</span>
            </div>
            {error && <div className="dg-notice dg-notice--error" role="alert"><CircleAlert aria-hidden="true" /><span>{error}</span></div>}
            {target === "patient" && patientLoadError && <div className="dg-notice dg-notice--error" role="alert"><CircleAlert aria-hidden="true" /><span>{patientLoadError}</span></div>}

            <div className="dg-wizard-layout">
              <aside className="dg-wizard-stepper" aria-label="Tiến trình đánh giá">
                <div className="dg-wizard-progress-heading">
                  <span>Tiến trình hoàn thiện hồ sơ sàng lọc</span>
                  <strong>{Math.round(((wizardStep + 1) / wizardSteps.length) * 100)}% Hoàn tất</strong>
                </div>
                <div
                  className="dg-wizard-progress-track"
                  role="progressbar"
                  aria-label="Tiến trình đánh giá"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(((wizardStep + 1) / wizardSteps.length) * 100)}
                >
                  <i style={{ width: `${((wizardStep + 1) / wizardSteps.length) * 100}%` }} />
                </div>
                <ol>
                  {wizardSteps.map((label, index) => (
                    <li key={label} className={index === wizardStep ? "is-current" : index < completedSteps ? "is-complete" : ""}>
                      <span>{index + 1}</span>
                      <div><b>{label}</b><small>{index < wizardStep ? "Đã hoàn tất" : index === wizardStep ? "Đang thực hiện" : "Chưa thực hiện"}</small></div>
                    </li>
                  ))}
                </ol>
              </aside>

              <form className="dg-sections dg-wizard-main" onSubmit={(event) => void submit(event)}>
          {target === "patient" && wizardStep === 0 && (
            <Section step={1} title="Thông tin hồ sơ bệnh nhân">
              <div className="dg-card dg-card--grid">
                <div className="dg-fields dg-patient-search">
                  <Field id="patient-select" label="Hồ sơ bệnh nhân">
                    <div className="dg-patient-combobox">
                      <input id="patient-select" className="dg-input" role="combobox" aria-autocomplete="list"
                        aria-expanded={patientOptionsOpen} aria-controls="patient-options" autoComplete="off"
                        placeholder="Chọn hồ sơ đã có hoặc tạo mới"
                        value={patientSearch} disabled={patientCreateBusy}
                        onFocus={() => setPatientOptionsOpen(true)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") setPatientOptionsOpen(false);
                        }}
                        onChange={(event) => {
                          setHasStartedInput(true);
                          const value = event.target.value;
                          setPatientSearch(value);
                          if (value.trim()) {
                            setPatientProfileMode("existing");
                            setGeneratedPatientCode("");
                          }
                          setError("");
                          setPatientOptionsOpen(true);
                          if (selectedPatientId) {
                            setPatientBirthdateTouched(false);
                            setPatientPhoneTouched(false);
                            updateDraft({
                              selectedPatientId: "",
                              patientName: "",
                              patientCode: "",
                              patientBirthdate: "",
                              patientGender: "",
                              patientPhone: "",
                              features: initialFeatures(mode),
                              height: "",
                              weight: "",
                            });
                          }
                        }} />
                      {patientOptionsOpen && (
                        <div id="patient-options" role="listbox" className="dg-patient-options">
                          <button type="button" role="option" aria-selected={patientProfileMode === "new"} onClick={startNewPatient}>
                            <strong>+ Tạo hồ sơ mới</strong>
                          </button>
                          {existingPatients.map((patient) => (
                            <button type="button" role="option" aria-selected={selectedPatientId === patient.patientId}
                              key={patient.patientId} onClick={() => void choosePatient(patient)}>
                              <strong>{patient.fullName}</strong>
                              <span>{patient.patientCode} · {patient.phone || "Chưa có SĐT"}</span>
                            </button>
                          ))}
                          {!existingPatients.length && patientSearch.trim()
                            && <p role="status">Không tìm thấy hồ sơ phù hợp.</p>}
                        </div>
                      )}
                    </div>
                    {patientPrefillBusy && <p className="dg-row-hint" role="status">Đang tải dữ liệu gần nhất ở chế độ {mode === "clinical" ? "lâm sàng" : "phi lâm sàng"}…</p>}
                  </Field>
                </div>
                <div className="dg-fields dg-patient-new">
                  <Field id="patient-code" label="Mã bệnh nhân">
                    <input id="patient-code" className="dg-input"
                      value={selectedPatientId ? patientCode : generatedPatientCode}
                      readOnly disabled placeholder="Mã sẽ được cấp khi lưu hồ sơ" />
                    {!selectedPatientId && patientCodeLoading && <p className="dg-row-hint" role="status">Đang cấp mã bệnh nhân…</p>}
                    {!selectedPatientId && patientCodeError && <p className="dg-row-hint" role="alert">
                      {patientCodeError}
                      <button type="button" className="dg-patient-code-retry"
                        onClick={() => setPatientCodeRequest((value) => value + 1)}>Thử cấp lại</button>
                    </p>}
                  </Field>
                  <Field id="patient-name" label="Họ và tên">
                    <input id="patient-name" className="dg-input" value={patientName}
                      onChange={(event) => { setHasStartedInput(true); updateDraft({ patientName: event.target.value }); }}
                      required minLength={2} maxLength={120}
                      disabled={patientCreateBusy || Boolean(selectedPatientId) || patientProfileMode === "existing"} />
                  </Field>
                  <Field id="patient-birthdate" label="Ngày sinh">
                    <input id="patient-birthdate" className="dg-input" type="date" lang="vi" placeholder="dd/mm/yyyy"
                      min={earliestPatientBirthdate()} max={localISODate()}
                      value={parseDateOfBirth(patientBirthdate) ?? ""}
                      onChange={(event) => {
                        setHasStartedInput(true);
                        updateDraft({ patientBirthdate: formatDateOfBirth(event.currentTarget.value) });
                      }}
                      onBlur={() => setPatientBirthdateTouched(true)}
                      required disabled={patientCreateBusy || Boolean(selectedPatientId) || patientProfileMode === "existing"}
                      aria-invalid={patientBirthdateTouched && Boolean(patientBirthdateError(patientBirthdate))}
                      aria-describedby={patientBirthdateTouched ? "patient-birthdate-error" : undefined} />
                    {patientBirthdateTouched && patientBirthdateError(patientBirthdate)
                      && <p id="patient-birthdate-error" className="dg-field-error" role="alert">{patientBirthdateError(patientBirthdate)}</p>}
                  </Field>
                  <Field label="Giới tính">
                    <Segmented label="Giới tính bệnh nhân" value={patientGender}
                      disabled={patientCreateBusy || Boolean(selectedPatientId) || patientProfileMode === "existing"}
                      onChange={(value) => { setHasStartedInput(true); updateDraft({ patientGender: value as Gender }); }}
                      options={[{ value: "male", label: "Nam" }, { value: "female", label: "Nữ" }]} />
                  </Field>
                  <Field id="patient-phone" label="Số điện thoại">
                    <input id="patient-phone" className="dg-input" type="tel" inputMode="numeric" autoComplete="tel-national"
                      maxLength={10} pattern="0[0-9]{9}" title="Nhập 10 chữ số, bắt đầu bằng số 0"
                      placeholder="0xxxxxxxxx" value={patientPhone}
                      onChange={(event) => { setHasStartedInput(true); updateDraft({ patientPhone: event.target.value }); }}
                      onBlur={() => setPatientPhoneTouched(true)}
                      required disabled={patientCreateBusy || Boolean(selectedPatientId) || patientProfileMode === "existing"}
                      aria-invalid={patientPhoneTouched && Boolean(patientPhoneError(patientPhone))}
                      aria-describedby={patientPhoneTouched ? "patient-phone-error" : undefined} />
                    {patientPhoneTouched && patientPhoneError(patientPhone)
                      && <p id="patient-phone-error" className="dg-field-error" role="alert">{patientPhoneError(patientPhone)}</p>}
                  </Field>
                </div>
              </div>
            </Section>
          )}

          {visibleGroups.map((group, index) => {
            const groupStep = index + groupStepOffset;
            if (groupStep !== wizardStep) return null;
            return (
            <Section key={group.id} step={groupStep + 1} title={group.title} hint={group.hint}>
              {group.id === "basic" ? (
                <div className="dg-card dg-card--grid dg-card--basic">
                  <div className="dg-fields dg-fields--4">
                    {target === "self" && (
                      <Field id="self-birthdate" label="Ngày sinh">
                        <input id="self-birthdate" className="dg-input" type="text" inputMode="numeric" maxLength={10}
                        placeholder="dd/mm/yyyy" value={patientBirthdate}
                        onChange={(event) => { setHasStartedInput(true); updateDraft({ patientBirthdate: formatBirthdateInput(event.target.value) }); }} required />
                      </Field>
                    )}
                    <Field id="feature-age" label="Tuổi (tự động)">
                      <input id="feature-age" className="dg-input" type="text" inputMode="numeric" readOnly aria-readonly="true"
                        value={age ?? ""} placeholder="Nhập ngày sinh để tính" />
                    </Field>
                    {target === "self" && (
                      <Field label="Giới tính">
                        <Segmented label="Giới tính" options={sexField?.options ?? []} value={features.sex ?? ""} onChange={(value) => setFeature("sex", value)} />
                      </Field>
                    )}
                    <Field id="feature-height" label="Chiều cao">
                      <div className="dg-unit">
                        <input id="feature-height" className="dg-input" type="number" inputMode="decimal" min={100} max={250} step={0.1} required
                          placeholder="Ví dụ: 165" value={height} onChange={(event) => { setHasStartedInput(true); updateDraft({ height: event.target.value }); }} />
                        <span>cm</span>
                      </div>
                    </Field>
                    <Field id="feature-weight" label="Cân nặng" className="dg-bmi-weight-field">
                      <div className="dg-unit">
                        <input id="feature-weight" className="dg-input" type="number" inputMode="decimal" min={20} max={300} step={0.1} required
                          placeholder="Ví dụ: 60" value={weight} onChange={(event) => { setHasStartedInput(true); updateDraft({ weight: event.target.value }); }} />
                        <span>kg</span>
                      </div>
                    </Field>
                  </div>
                  <div className={`dg-bmi-card dg-bmi-card--${category.tone}`} aria-live="polite">
                    <div className="dg-bmi-card-heading">
                      <span>CHỈ SỐ SINH TRẮC TRỰC TIẾP</span>
                      <strong>Chuẩn Châu Á</strong>
                    </div>
                    <div className="dg-bmi-value-row">
                      <div className="dg-bmi-value">
                        <strong>{bmiText ?? "—"}</strong>
                        {bmiText && <span>kg/m²</span>}
                      </div>
                      <span className="dg-bmi-icon"><Gauge aria-hidden="true" /></span>
                    </div>
                    <p className="dg-bmi-caption">Thang đo chuẩn người Châu Á (ID&amp;I WPRO)</p>
                    <div className="dg-bmi-gauge" role="img" aria-label={bmiText ? `BMI ${bmiText}, ${category.label}` : "Chưa có chỉ số BMI"}>
                      <span className="dg-bmi-gauge-track" />
                      {bmiGaugePosition !== null && <i style={{ left: `${bmiGaugePosition}%` }} />}
                    </div>
                    <div className="dg-bmi-gauge-labels" aria-hidden="true">
                      <span>&lt;18.5 Thiếu</span><span>18.5 – 22.9 Chuẩn</span><span>23 – 24.9 Thừa</span><span>≥25 Béo phì</span>
                    </div>
                    <div className="dg-bmi-stats">
                      <div><span>Tuổi</span><strong>{age ?? "—"}</strong></div>
                      <div><span>Giới tính</span><strong>{genderLabel}</strong></div>
                      <div><span>Cân nặng</span><strong>{weight ? `${weight} kg` : "—"}</strong></div>
                    </div>
                  </div>
                  {bmiOutOfRange && <p className="dg-field-error" role="alert">BMI tính ra nằm ngoài khoảng 10 – 100 mà mô hình chấp nhận. Vui lòng kiểm tra lại chiều cao và cân nặng.</p>}
                </div>
              ) : (
                <div className="dg-card">
                  {FEATURE_FIELDS[mode].filter((field) => field.group === group.id).map(renderRow)}
                </div>
              )}
            </Section>
            );
          })}

          {wizardStep === wizardSteps.length - 1 && (
            <section className="dg-review-panel" aria-labelledby="wizard-review-title">
              <h2 id="wizard-review-title">Xem lại thông tin trước khi dự đoán</h2>
              <p>Kiểm tra ngày sinh, giới tính, chiều cao, cân nặng và các câu đã trả lời. Bạn có thể quay lại thay đổi trước khi gửi mô hình.</p>
              <div className="dg-review-grid">
                {target === "patient" && <div><span>Bệnh nhân</span><strong>{selectedPatient?.fullName || patientName || "Chưa nhập"}</strong></div>}
                <div><span>Tuổi</span><strong>{age ?? "Chưa có"}</strong></div>
                <div><span>BMI</span><strong>{bmiText ? `${bmiText} kg/m²` : "Chưa có"}</strong></div>
                <div><span>Câu chưa trả lời</span><strong>{missingOptional}</strong></div>
              </div>
            </section>
          )}

          <div className="dg-actions">
            {hasStartedInput && tooManyMissing && <div className="dg-notice dg-notice--warning" role="alert">
              <AlertTriangle aria-hidden="true" /><span>{missingMessage}</span>
            </div>}
            <div className="dg-actions-buttons">
              {wizardStep > 0 ? (
                <button type="button" className="dg-btn-secondary" onClick={() => setWizardStep((step) => Math.max(0, step - 1))} disabled={busy}>Quay lại</button>
              ) : (
                <button type="button" className="dg-btn-secondary" onClick={reset} disabled={busy}>Đặt lại</button>
              )}
              {wizardStep < wizardSteps.length - 1 ? (
                <button type="button" className="dg-submit"
                  disabled={target === "patient" && wizardStep === 0 && (patientCreateBusy || patientCodeLoading)}
                  onClick={() => {
                    if (target === "patient" && wizardStep === 0) void continueFromPatientStep();
                    else setWizardStep((step) => Math.min(wizardSteps.length - 1, step + 1));
                  }}>
                  Tiếp tục
                </button>
              ) : (
                <button type="submit" className="dg-submit" disabled={busy || tooManyMissing}>
                  {busy ? <Loader2 className="dg-spin" /> : <Activity />}
                  {busy ? "Đang xử lý..." : "Dự đoán ngay"}
                </button>
              )}
            </div>
          </div>
              </form>
            </div>
          </>
        )}
      </div>
      {guideOpen && (
        <Modal title="Hướng dẫn đo chỉ số" onClose={() => setGuideOpen(false)}>
          <div className="dg-guide-content">
            <p>Để hệ thống tính BMI chính xác hơn:</p>
            <ul>
              <li>Đo chiều cao khi đứng thẳng, không mang giày dép; nhập theo centimet (cm).</li>
              <li>Cân vào thời điểm thuận tiện, trên mặt phẳng ổn định; nhập theo kilogram (kg).</li>
              <li>Tuổi được tính tự động từ ngày sinh và BMI được cập nhật sau khi nhập đủ chiều cao, cân nặng.</li>
            </ul>
            <p className="dg-guide-note">Các chỉ số và kết quả chỉ phục vụ sàng lọc tham khảo, không thay thế tư vấn y tế.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}