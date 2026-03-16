import { useCallback, useEffect, useState } from "react";
import { Button, Card, Container, Form, Spinner, Table } from "react-bootstrap";
import * as XLSX from "xlsx";
import { Link, useNavigate } from "react-router-dom";
import { CreateParticipantDto, serverApi } from "../api/ServerApi";
import CreateModal from "../components/CreateModal";
import DeleteModal from "../components/DeleteModal";
import EditModal from "../components/EditModal";
import { MainContainer } from "../components/MainContainer";
import QrModal from "../components/QrModal";
import { CheckIcon } from "../components/icons/CheckIcon";
import { CloseIcon } from "../components/icons/CloseIcon";
import { DeleteIcon } from "../components/icons/DeleteIcon";
import { EditIcon } from "../components/icons/EditIcon";
import { EmptyIcon } from "../components/icons/EmptyIcon";
import { QrIcon } from "../components/icons/QrIcon";

export interface Participant {
  user_id: string;
  user_name: string;
  user_phone: string;
  birth_date: string;
  first_time: boolean;
  city: string;
  church: string;
  email: string;
  promo_code: string;
  promo_discount: number;
  payment_amount: number;
  enter_date: string;
  paid: boolean;
  billFile: string;
  payment_date: string;
  letter_date: string;
  participant_number: number;
  created_at: string;
  member_of_church?: boolean | null;
  conference_amount?: number | null;
  conference_payment_method?: string | null;
  conference_status?: string | null;
  banquet_amount?: number | null;
  banquet_payment_method?: string | null;
  banquet_status?: string | null;
  lunch_amount?: number | null;
  lunch_payment_method?: string | null;
  lunch_status?: string | null;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Наличные",
  card: "Безнал",
  "": "Пусто",
};
const PAYMENT_STATUS_LABELS: Record<string, string> = {
  paid: "Оплачено",
  unpaid: "Не оплачено",
  "": "Пусто",
};
function formatPaymentMethod(v: string | null | undefined) {
  if (v == null || v === "") return "Пусто";
  return PAYMENT_METHOD_LABELS[v] ?? v;
}
function formatPaymentStatus(v: string | null | undefined) {
  if (v == null || v === "") return "Пусто";
  return PAYMENT_STATUS_LABELS[v] ?? v;
}

/** Отображаем телефон только цифрами (без + - ( ) и пробелов) */
function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  return digits || "—";
}

function PaymentMethodCell({ value }: { value: string | null | undefined }) {
  if (value === "cash") return <span>Наличные</span>;
  if (value === "card") return <span>Безнал</span>;
  return (
    <span
      className="d-inline-flex align-items-center justify-content-center"
      title="Пусто"
    >
      <EmptyIcon size={20} />
    </span>
  );
}

function PaymentStatusCell({ value }: { value: string | null | undefined }) {
  if (value === "paid")
    return (
      <span
        className="d-inline-flex align-items-center justify-content-center"
        title="Оплачено"
      >
        <CheckIcon size={20} />
      </span>
    );
  if (value === "unpaid")
    return (
      <span
        className="d-inline-flex align-items-center justify-content-center"
        title="Не оплачено"
      >
        <CloseIcon size={20} />
      </span>
    );
  return (
    <span
      className="d-inline-flex align-items-center justify-content-center"
      title="Пусто"
    >
      <EmptyIcon size={20} />
    </span>
  );
}

export const Main = () => {
  const [pending, setPending] = useState<boolean>(true);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantToQr, setParticipantToQr] = useState<Participant | null>(
    null
  );
  const [participantToEdit, setParticipantToEdit] =
    useState<Participant | null>(null);
  const [participantToDelete, setParticipantToDelete] =
    useState<Participant | null>(null);
  const [qrModal, setQrModal] = useState<boolean>(true);
  const [editModal, setEditModal] = useState<boolean>(false);
  const [deleteModal, setDeleteModal] = useState<boolean>(false);
  const [createModal, setCreateModal] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"price" | "alphabet" | "default">(
    "default"
  );
  type PresetFilter =
    | ""
    | "church_members"
    | "conference"
    | "banquet"
    | "lunch"
    | "debtors";
  const [presetFilter, setPresetFilter] = useState<PresetFilter>("");
  const [colFilterChurch, setColFilterChurch] = useState("");
  const [colFilterConfAmount, setColFilterConfAmount] = useState("");
  const [colFilterConfMethod, setColFilterConfMethod] = useState("");
  const [colFilterConfStatus, setColFilterConfStatus] = useState("");
  const [colFilterBanquetAmount, setColFilterBanquetAmount] = useState("");
  const [colFilterBanquetStatus, setColFilterBanquetStatus] = useState("");
  const [colFilterLunchAmount, setColFilterLunchAmount] = useState("");
  const [colFilterLunchStatus, setColFilterLunchStatus] = useState("");
  const [colFilterName, setColFilterName] = useState("");
  const [colFilterMember, setColFilterMember] = useState<"" | "yes" | "no">("");
  const [colFilterBanquetMethod, setColFilterBanquetMethod] = useState("");
  const [colFilterLunchMethod, setColFilterLunchMethod] = useState("");

  const navigate = useNavigate();

  const getParticipants = async () => {
    setPending(true);
    const response = await serverApi.getParticipants();
    if (response && response.status === 200) {
      setParticipants(response.data.participants);
    }
    setPending(false);
  };

  const checkToken = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response: any = await serverApi.validateToken(token);
    if (response.data.success === false) {
      navigate("/login");
      localStorage.removeItem("token");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const updatePaticipant = async (params: {
    userId: string;
    data: CreateParticipantDto;
  }) => {
    setPending(true);
    await serverApi.updateParticipant(params);
    getParticipants();
  };

  const createPaticipant = async (params: CreateParticipantDto) => {
    setPending(true);
    await serverApi.createUser(params);
    getParticipants();
  };

  const deleteParticipant = async (userId: string) => {
    setPending(true);
    await serverApi.deleteParticipant(userId);
    getParticipants();
  };

  const exportToExcel = () => {
    const headers = [
      "ФИО",
      "Церковь",
      "Член церкви",
      "Телефон",
      "Конференция: Сумма",
      "Конференция: Способ",
      "Конференция: Статус",
      "Банкет: Сумма",
      "Банкет: Способ",
      "Банкет: Статус",
      "Обеды: Сумма",
      "Обеды: Способ",
      "Обеды: Статус",
    ];
    const rows = filteredParticipants.map((p) => {
      const confAmount = p.conference_amount ?? p.payment_amount ?? 0;
      const confStatus = p.conference_status ?? (p.paid ? "paid" : "unpaid");
      const hasBanquet =
        p.banquet_amount != null && !Number.isNaN(Number(p.banquet_amount));
      const hasLunch =
        p.lunch_amount != null && !Number.isNaN(Number(p.lunch_amount));
      return [
        p.user_name || "",
        p.church || "",
        p.member_of_church ? "Да" : "Нет",
        p.user_phone || "",
        confAmount ? String(confAmount) : "",
        formatPaymentMethod(p.conference_payment_method),
        formatPaymentStatus(confStatus),
        hasBanquet ? String(p.banquet_amount) : "—",
        formatPaymentMethod(p.banquet_payment_method),
        formatPaymentStatus(p.banquet_status),
        hasLunch ? String(p.lunch_amount) : "—",
        formatPaymentMethod(p.lunch_payment_method),
        formatPaymentStatus(p.lunch_status),
      ];
    });
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Участники");
    XLSX.writeFile(
      wb,
      `participants_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  useEffect(() => {
    checkToken();
    getParticipants();
  }, [checkToken]);

  if (pending) {
    return (
      <MainContainer>
        <Spinner variant="secondary" />
      </MainContainer>
    );
  }

  // Фильтр по пресетам и колонкам (без поиска)
  const filteredByPresetAndColumns = participants.filter((i) => {
    if (presetFilter === "church_members" && !i.member_of_church)
      return false;
    if (presetFilter === "conference") {
      const ca = i.conference_amount ?? i.payment_amount;
      if (ca == null || (typeof ca === "number" && ca === 0)) return false;
    }
    if (presetFilter === "banquet") {
      const ba = i.banquet_amount;
      if (ba == null || Number.isNaN(Number(ba))) return false;
    }
    if (presetFilter === "lunch") {
      const la = i.lunch_amount;
      if (la == null || Number.isNaN(Number(la))) return false;
    }
    if (presetFilter === "debtors") {
      const confStatus = i.conference_status ?? (i.paid ? "paid" : "unpaid");
      const confAmount = i.conference_amount ?? i.payment_amount;
      const hasConf = confAmount != null && Number(confAmount) > 0;
      const hasBanquet =
        i.banquet_amount != null && !Number.isNaN(Number(i.banquet_amount));
      const hasLunch =
        i.lunch_amount != null && !Number.isNaN(Number(i.lunch_amount));
      const confUnpaid = hasConf && confStatus === "unpaid";
      const banquetUnpaid = hasBanquet && i.banquet_status === "unpaid";
      const lunchUnpaid = hasLunch && i.lunch_status === "unpaid";
      if (!confUnpaid && !banquetUnpaid && !lunchUnpaid) return false;
    }
    if (
      colFilterChurch.trim() &&
      !(i.church || "")
        .toLowerCase()
        .includes(colFilterChurch.trim().toLowerCase())
    )
      return false;
    if (colFilterConfAmount.trim()) {
      const v = Number(colFilterConfAmount.trim());
      const ca = i.conference_amount ?? i.payment_amount;
      if (Number(ca) !== v) return false;
    }
    if (
      colFilterConfMethod &&
      (i.conference_payment_method || "") !== colFilterConfMethod
    )
      return false;
    if (colFilterConfStatus) {
      const s = i.conference_status ?? (i.paid ? "paid" : "unpaid");
      if (s !== colFilterConfStatus) return false;
    }
    if (colFilterBanquetAmount.trim()) {
      const v = Number(colFilterBanquetAmount.trim());
      if (Number(i.banquet_amount) !== v) return false;
    }
    if (
      colFilterBanquetStatus &&
      (i.banquet_status || "") !== colFilterBanquetStatus
    )
      return false;
    if (colFilterLunchAmount.trim()) {
      const v = Number(colFilterLunchAmount.trim());
      if (Number(i.lunch_amount) !== v) return false;
    }
    if (
      colFilterLunchStatus &&
      (i.lunch_status || "") !== colFilterLunchStatus
    )
      return false;
    if (
      colFilterName.trim() &&
      !(i.user_name || "")
        .toLowerCase()
        .includes(colFilterName.trim().toLowerCase())
    )
      return false;
    if (colFilterMember === "yes" && !i.member_of_church) return false;
    if (colFilterMember === "no" && i.member_of_church) return false;
    if (
      colFilterBanquetMethod &&
      (i.banquet_payment_method || "") !== colFilterBanquetMethod
    )
      return false;
    if (
      colFilterLunchMethod &&
      (i.lunch_payment_method || "") !== colFilterLunchMethod
    )
      return false;
    return true;
  });

  const filteredParticipants = [...filteredByPresetAndColumns].sort((a, b) => {
      if (sortBy === "alphabet")
        return (a.user_name || "").localeCompare(b.user_name || "");
      if (sortBy === "price")
        return (
          (b.conference_amount ?? b.payment_amount ?? 0) -
          (a.conference_amount ?? a.payment_amount ?? 0)
        );
      const paidSort =
        ((b.conference_status ?? (b.paid ? "paid" : "unpaid")) === "paid"
          ? 1
          : 0) -
        ((a.conference_status ?? (a.paid ? "paid" : "unpaid")) === "paid"
          ? 1
          : 0);
      if (paidSort !== 0) return paidSort;
      return (a.participant_number || 0) - (b.participant_number || 0);
    });

  const accentColor = "#050E25";
  return (
    <Container
      className="d-flex flex-column p-4 bg-white"
      style={{ maxWidth: "100%", color: "#333", paddingBottom: "120px" }}
    >
      {/* Header */}
      <Card
        className="mb-4 shadow-sm border-0"
        style={{ background: "#050E25" }}
      >
        <Card.Body className="p-2 px-4">
          <div className="d-flex justify-content-end align-items-center">
            <div className="d-flex gap-2">
              {/* <Button variant="light" onClick={() => navigate("/statistics")} className="shadow-sm">Статистика</Button> */}
              <Button variant="outline-light" onClick={handleLogout}>
                Выйти
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Controls Card */}
      <Card className="mb-4 shadow-sm border-0">
        <Card.Body className="p-4">
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <span className="text-muted small" style={{ whiteSpace: "nowrap" }}>
              Быстрые фильтры:
            </span>
            <Button
              size="sm"
              variant={presetFilter === "" ? "dark" : "outline-secondary"}
              onClick={() => setPresetFilter("")}
              style={
                presetFilter === ""
                  ? { backgroundColor: accentColor, borderColor: accentColor }
                  : undefined
              }
            >
              Сбросить все
            </Button>
              <Button
                size="sm"
                variant={
                  presetFilter === "church_members"
                    ? "dark"
                    : "outline-secondary"
                }
                onClick={() =>
                  setPresetFilter(
                    presetFilter === "church_members" ? "" : "church_members"
                  )
                }
                style={
                  presetFilter === "church_members"
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : undefined
                }
              >
                Члены церкви
              </Button>
              <Button
                size="sm"
                variant={
                  presetFilter === "conference" ? "dark" : "outline-secondary"
                }
                onClick={() =>
                  setPresetFilter(
                    presetFilter === "conference" ? "" : "conference"
                  )
                }
                style={
                  presetFilter === "conference"
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : undefined
                }
              >
                Заявки на конференцию
              </Button>
              <Button
                size="sm"
                variant={
                  presetFilter === "banquet" ? "dark" : "outline-secondary"
                }
                onClick={() =>
                  setPresetFilter(presetFilter === "banquet" ? "" : "banquet")
                }
                style={
                  presetFilter === "banquet"
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : undefined
                }
              >
                Заявки на банкет
              </Button>
              <Button
                size="sm"
                variant={
                  presetFilter === "lunch" ? "dark" : "outline-secondary"
                }
                onClick={() =>
                  setPresetFilter(presetFilter === "lunch" ? "" : "lunch")
                }
                style={
                  presetFilter === "lunch"
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : undefined
                }
              >
                Заявки на обед
              </Button>
              <Button
                size="sm"
                variant={
                  presetFilter === "debtors" ? "dark" : "outline-secondary"
                }
                onClick={() =>
                  setPresetFilter(presetFilter === "debtors" ? "" : "debtors")
                }
                style={
                  presetFilter === "debtors"
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : undefined
                }
              >
                Должники
              </Button>
            <span className="text-muted small ms-1" style={{ whiteSpace: "nowrap" }}>
              Сортировка:
            </span>
            <Form.Select
              style={{ width: "auto", minWidth: "180px" }}
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "price" | "alphabet" | "default"
                )
              }
            >
              <option value="default">По умолчанию</option>
              <option value="alphabet">По алфавиту</option>
              <option value="price">По цене</option>
            </Form.Select>
            <Button
              variant="primary"
              onClick={() => setCreateModal(true)}
              className="shadow-sm"
              style={{
                whiteSpace: "nowrap",
                backgroundColor: accentColor,
                borderColor: accentColor,
              }}
            >
              Добавить участника
            </Button>
            <Button
              variant="outline-primary"
              onClick={exportToExcel}
              className="shadow-sm"
              style={{
                whiteSpace: "nowrap",
                color: accentColor,
                borderColor: accentColor,
              }}
            >
              Экспорт в Excel
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Table Card */}
      <Card className="shadow-sm border-0" style={{ marginBottom: "120px" }}>
        <Card.Body className="p-0">
          <div style={{ overflowX: "auto" }}>
            <Table hover responsive className="mb-0">
              <thead style={{ background: "#f8f9fa" }}>
                <tr>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    ФИО
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Церковь
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                      textAlign: "center",
                    }}
                  >
                    Член церкви
                  </th>
                  <th
                    className="border-end"
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                      minWidth: "140px",
                    }}
                  >
                    Телефон
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Конф: Сумма
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Конф: Способ
                  </th>
                  <th
                    className="border-end"
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Конф: Статус
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Банкет: Сумма
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Банкет: Способ
                  </th>
                  <th
                    className="border-end"
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Банкет: Статус
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Обеды: Сумма
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Обеды: Способ
                  </th>
                  <th
                    className="border-end"
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    Обеды: Статус
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontWeight: 600,
                      borderBottom: "1px solid #dee2e6",
                      textAlign: "center",
                    }}
                  >
                    Действия
                  </th>
                </tr>
                <tr style={{ background: "#f0f2f5" }}>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Control
                      size="sm"
                      placeholder="Фильтр"
                      value={colFilterName}
                      onChange={(e) => setColFilterName(e.target.value)}
                      style={{ maxWidth: 120 }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Control
                      size="sm"
                      placeholder="Фильтр"
                      value={colFilterChurch}
                      onChange={(e) => setColFilterChurch(e.target.value)}
                      style={{ maxWidth: 120 }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterMember}
                      onChange={(e) =>
                        setColFilterMember(
                          e.target.value as "" | "yes" | "no"
                        )
                      }
                      style={{ maxWidth: 90 }}
                    >
                      <option value="">Все</option>
                      <option value="yes">Да</option>
                      <option value="no">Нет</option>
                    </Form.Select>
                  </td>
                  <td
                    className="border-end"
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  />
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Control
                      size="sm"
                      type="number"
                      placeholder="Сумма"
                      value={colFilterConfAmount}
                      onChange={(e) => setColFilterConfAmount(e.target.value)}
                      style={{ maxWidth: 80 }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterConfMethod}
                      onChange={(e) => setColFilterConfMethod(e.target.value)}
                      style={{ maxWidth: 100 }}
                    >
                      <option value="">Все</option>
                      <option value="cash">Наличные</option>
                      <option value="card">Безнал</option>
                    </Form.Select>
                  </td>
                  <td
                    className="border-end"
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterConfStatus}
                      onChange={(e) => setColFilterConfStatus(e.target.value)}
                      style={{ maxWidth: 110 }}
                    >
                      <option value="">Все</option>
                      <option value="paid">Оплачено</option>
                      <option value="unpaid">Не оплачено</option>
                    </Form.Select>
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Control
                      size="sm"
                      type="number"
                      placeholder="Сумма"
                      value={colFilterBanquetAmount}
                      onChange={(e) =>
                        setColFilterBanquetAmount(e.target.value)
                      }
                      style={{ maxWidth: 80 }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterBanquetMethod}
                      onChange={(e) =>
                        setColFilterBanquetMethod(e.target.value)
                      }
                      style={{ maxWidth: 100 }}
                    >
                      <option value="">Все</option>
                      <option value="cash">Наличные</option>
                      <option value="card">Безнал</option>
                    </Form.Select>
                  </td>
                  <td
                    className="border-end"
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterBanquetStatus}
                      onChange={(e) =>
                        setColFilterBanquetStatus(e.target.value)
                      }
                      style={{ maxWidth: 110 }}
                    >
                      <option value="">Все</option>
                      <option value="paid">Оплачено</option>
                      <option value="unpaid">Не оплачено</option>
                    </Form.Select>
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Control
                      size="sm"
                      type="number"
                      placeholder="Сумма"
                      value={colFilterLunchAmount}
                      onChange={(e) => setColFilterLunchAmount(e.target.value)}
                      style={{ maxWidth: 80 }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterLunchMethod}
                      onChange={(e) => setColFilterLunchMethod(e.target.value)}
                      style={{ maxWidth: 100 }}
                    >
                      <option value="">Все</option>
                      <option value="cash">Наличные</option>
                      <option value="card">Безнал</option>
                    </Form.Select>
                  </td>
                  <td
                    className="border-end"
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  >
                    <Form.Select
                      size="sm"
                      value={colFilterLunchStatus}
                      onChange={(e) => setColFilterLunchStatus(e.target.value)}
                      style={{ maxWidth: 110 }}
                    >
                      <option value="">Все</option>
                      <option value="paid">Оплачено</option>
                      <option value="unpaid">Не оплачено</option>
                    </Form.Select>
                  </td>
                  <td
                    style={{
                      padding: "0.25rem",
                      borderBottom: "2px solid #dee2e6",
                    }}
                  />
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((p, index) => {
                  const confAmount =
                    p.conference_amount ?? p.payment_amount ?? 0;
                  const confStatus =
                    p.conference_status ?? (p.paid ? "paid" : "unpaid");
                  const hasBanquet =
                    p.banquet_amount != null &&
                    !Number.isNaN(Number(p.banquet_amount));
                  const hasLunch =
                    p.lunch_amount != null &&
                    !Number.isNaN(Number(p.lunch_amount));
                  return (
                    <tr
                      key={p.user_id}
                      style={{
                        borderBottom:
                          index < filteredParticipants.length - 1
                            ? "1px solid #f0f0f0"
                            : "none",
                      }}
                    >
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <Link
                          to={`/participant/${p.user_id}`}
                          className="text-decoration-none fw-semibold"
                          style={{ color: accentColor }}
                        >
                          {p.user_name || "—"}
                        </Link>
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        {p.church || "—"}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          verticalAlign: "middle",
                          textAlign: "center",
                        }}
                      >
                        {p.member_of_church === true ? (
                          <CheckIcon size={20} />
                        ) : (
                          <CloseIcon size={20} />
                        )}
                      </td>
                      <td
                        className="border-end"
                        style={{
                          padding: "0.75rem",
                          verticalAlign: "middle",
                          minWidth: "140px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatPhoneDisplay(p.user_phone)}
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        {confAmount ? (
                          <span className="fw-semibold">
                            {Number(confAmount)} ₽
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentMethodCell
                          value={p.conference_payment_method}
                        />
                      </td>
                      <td
                        className="border-end"
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentStatusCell value={confStatus} />
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        {hasBanquet ? (
                          <span>{Number(p.banquet_amount)} ₽</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentMethodCell value={p.banquet_payment_method} />
                      </td>
                      <td
                        className="border-end"
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentStatusCell value={p.banquet_status} />
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        {hasLunch ? (
                          <span>{Number(p.lunch_amount)} ₽</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentMethodCell value={p.lunch_payment_method} />
                      </td>
                      <td
                        className="border-end"
                        style={{ padding: "0.75rem", verticalAlign: "middle" }}
                      >
                        <PaymentStatusCell value={p.lunch_status} />
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          verticalAlign: "middle",
                          textAlign: "center",
                        }}
                      >
                        <div className="d-flex justify-content-center gap-1">
                          <div
                            role="button"
                            onClick={() => {
                              setParticipantToQr(p);
                              setQrModal(true);
                            }}
                            style={{
                              padding: "0.35rem",
                              borderRadius: "0.375rem",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "#e9ecef")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "transparent")
                            }
                            title="QR код"
                          >
                            <QrIcon size={18} />
                          </div>
                          <div
                            role="button"
                            onClick={() => {
                              setParticipantToEdit(p);
                              setEditModal(true);
                            }}
                            style={{
                              padding: "0.35rem",
                              borderRadius: "0.375rem",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "#e9ecef")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "transparent")
                            }
                            title="Редактировать"
                          >
                            <EditIcon size={18} />
                          </div>
                          <div
                            role="button"
                            onClick={() => {
                              setParticipantToDelete(p);
                              setDeleteModal(true);
                            }}
                            style={{
                              padding: "0.35rem",
                              borderRadius: "0.375rem",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor = "#fee")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "transparent")
                            }
                            title="Удалить"
                          >
                            <DeleteIcon size={18} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Панель итогов — зафиксирована внизу экрана */}
      <div
        className="p-3 border-top shadow-sm"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#f8f9fa",
          zIndex: 1020,
          borderTop: "2px solid #dee2e6",
        }}
      >
        <div className="d-flex flex-wrap gap-4 align-items-center justify-content-center justify-content-md-start">
          <div>
            <strong>Показано записей:</strong>{" "}
            <span className="text-dark">{filteredParticipants.length}</span>
          </div>
          <div className="d-flex flex-wrap gap-3">
            <div>
              <strong className="d-block small text-muted">Конференция</strong>
              <span>
                всего:{" "}
                {filteredParticipants.reduce(
                  (s, p) =>
                    s + Number(p.conference_amount ?? p.payment_amount ?? 0),
                  0
                )}{" "}
                ₽
              </span>
              <small className="d-block text-muted">
                оплачено:{" "}
                {filteredParticipants
                  .filter(
                    (p) =>
                      (p.conference_status ?? (p.paid ? "paid" : "unpaid")) ===
                      "paid"
                  )
                  .reduce(
                    (s, p) =>
                      s + Number(p.conference_amount ?? p.payment_amount ?? 0),
                    0
                  )}{" "}
                ₽ · должны:{" "}
                {filteredParticipants
                  .filter(
                    (p) =>
                      (p.conference_status ?? (p.paid ? "paid" : "unpaid")) ===
                      "unpaid"
                  )
                  .reduce(
                    (s, p) =>
                      s + Number(p.conference_amount ?? p.payment_amount ?? 0),
                    0
                  )}{" "}
                ₽
              </small>
              <small className="d-block text-muted">
                Нал:{" "}
                {filteredParticipants
                  .filter((p) => (p.conference_payment_method || "") === "cash")
                  .reduce(
                    (s, p) =>
                      s + Number(p.conference_amount ?? p.payment_amount ?? 0),
                    0
                  )}{" "}
                ₽ · Безнал:{" "}
                {filteredParticipants
                  .filter((p) => (p.conference_payment_method || "") === "card")
                  .reduce(
                    (s, p) =>
                      s + Number(p.conference_amount ?? p.payment_amount ?? 0),
                    0
                  )}{" "}
                ₽
              </small>
            </div>
            <div>
              <strong className="d-block small text-muted">Банкет</strong>
              <span>
                всего:{" "}
                {filteredParticipants.reduce(
                  (s, p) =>
                    s +
                    (p.banquet_amount != null &&
                    !Number.isNaN(Number(p.banquet_amount))
                      ? Number(p.banquet_amount)
                      : 0),
                  0
                )}{" "}
                ₽
              </span>
              <small className="d-block text-muted">
                оплачено:{" "}
                {filteredParticipants
                  .filter((p) => p.banquet_status === "paid")
                  .reduce(
                    (s, p) =>
                      s +
                      (p.banquet_amount != null ? Number(p.banquet_amount) : 0),
                    0
                  )}{" "}
                ₽ · должны:{" "}
                {filteredParticipants
                  .filter((p) => p.banquet_status === "unpaid")
                  .reduce(
                    (s, p) =>
                      s +
                      (p.banquet_amount != null ? Number(p.banquet_amount) : 0),
                    0
                  )}{" "}
                ₽
              </small>
              <small className="d-block text-muted">
                Нал:{" "}
                {filteredParticipants
                  .filter((p) => p.banquet_payment_method === "cash")
                  .reduce(
                    (s, p) =>
                      s +
                      (p.banquet_amount != null ? Number(p.banquet_amount) : 0),
                    0
                  )}{" "}
                ₽ · Безнал:{" "}
                {filteredParticipants
                  .filter((p) => p.banquet_payment_method === "card")
                  .reduce(
                    (s, p) =>
                      s +
                      (p.banquet_amount != null ? Number(p.banquet_amount) : 0),
                    0
                  )}{" "}
                ₽
              </small>
            </div>
            <div>
              <strong className="d-block small text-muted">Обеды</strong>
              <span>
                всего:{" "}
                {filteredParticipants.reduce(
                  (s, p) =>
                    s +
                    (p.lunch_amount != null &&
                    !Number.isNaN(Number(p.lunch_amount))
                      ? Number(p.lunch_amount)
                      : 0),
                  0
                )}{" "}
                ₽
              </span>
              <small className="d-block text-muted">
                оплачено:{" "}
                {filteredParticipants
                  .filter((p) => p.lunch_status === "paid")
                  .reduce(
                    (s, p) =>
                      s + (p.lunch_amount != null ? Number(p.lunch_amount) : 0),
                    0
                  )}{" "}
                ₽ · должны:{" "}
                {filteredParticipants
                  .filter((p) => p.lunch_status === "unpaid")
                  .reduce(
                    (s, p) =>
                      s + (p.lunch_amount != null ? Number(p.lunch_amount) : 0),
                    0
                  )}{" "}
                ₽
              </small>
              <small className="d-block text-muted">
                Нал:{" "}
                {filteredParticipants
                  .filter((p) => p.lunch_payment_method === "cash")
                  .reduce(
                    (s, p) =>
                      s + (p.lunch_amount != null ? Number(p.lunch_amount) : 0),
                    0
                  )}{" "}
                ₽ · Безнал:{" "}
                {filteredParticipants
                  .filter((p) => p.lunch_payment_method === "card")
                  .reduce(
                    (s, p) =>
                      s + (p.lunch_amount != null ? Number(p.lunch_amount) : 0),
                    0
                  )}{" "}
                ₽
              </small>
            </div>
          </div>
        </div>
      </div>
      {participantToQr && (
        <QrModal
          show={qrModal}
          onHide={() => setQrModal(false)}
          participant={participantToQr}
        />
      )}
      {participantToEdit && (
        <EditModal
          show={editModal}
          onHide={() => setEditModal(false)}
          participant={participantToEdit}
          onSubmit={updatePaticipant}
        />
      )}
      <CreateModal
        show={createModal}
        onHide={() => setCreateModal(false)}
        onSubmit={createPaticipant}
      />
      {participantToDelete && (
        <DeleteModal
          show={deleteModal}
          onHide={() => setDeleteModal(false)}
          participant={participantToDelete}
          onConfirm={deleteParticipant}
        />
      )}
    </Container>
  );
};
