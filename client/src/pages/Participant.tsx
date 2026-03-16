import { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
} from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { CreateParticipantDto, serverApi } from "../api/ServerApi";
import { CheckIcon } from "../components/icons/CheckIcon";
import { CloseIcon } from "../components/icons/CloseIcon";
import { MainContainer } from "../components/MainContainer";
import { getDateFormat } from "../utils/getDateFormat";
import { calculateAge } from "../utils/calculateAge";
import { Participant } from "./Main";
import EditModal from "../components/EditModal";

const ACCENT = "#050E25";

function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  return digits || "—";
}

function formatPaymentMethod(v: string | null | undefined) {
  if (v == null || v === "") return "—";
  return v === "cash" ? "Наличные" : v === "card" ? "Безнал" : v;
}

function formatPaymentStatus(v: string | null | undefined) {
  if (v == null || v === "") return "—";
  return v === "paid" ? "Оплачено" : v === "unpaid" ? "Не оплачено" : v;
}

export const ParticipantPage = () => {
  const { userId } = useParams();
  const [pending, setPending] = useState<boolean>(true);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const getParticipant = useCallback(async () => {
    if (!userId) return;
    setPending(true);
    const response = await serverApi.getSingleParticipant(userId);
    if (response && response.status === 200) {
      setParticipant(response.data.participant);
    }
    setPending(false);
  }, [userId]);

  useEffect(() => {
    getParticipant();
  }, [getParticipant]);

  const handleEnter = async () => {
    if (!userId) return;
    setPending(true);
    await serverApi.admitParticipant({
      userId: userId,
      datetime: String(new Date()),
    });
    getParticipant();
  };

  const handleCancelEnter = async () => {
    if (!userId) return;
    setPending(true);
    await serverApi.admitParticipant({
      userId: userId,
      datetime: "",
    });
    getParticipant();
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!userId || !event.target.files || event.target.files.length === 0)
      return;

    const file = event.target.files[0];
    setUploading(true);

    const response = await serverApi.uploadBill(userId, file);
    if (response && response.status === 200) {
      await getParticipant();
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownloadBill = async () => {
    if (!userId || !participant?.billFile) return;

    const response = await serverApi.downloadBill(userId);
    if (response && response.data) {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", participant.billFile);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }
  };

  const handleUpdateParticipant = async (params: {
    userId: string;
    data: CreateParticipantDto;
  }) => {
    setPending(true);
    await serverApi.updateParticipant(params);
    await getParticipant();
  };

  if (pending) {
    return (
      <MainContainer>
        <Spinner variant="secondary" />
      </MainContainer>
    );
  }

  if (!participant) {
    return (
      <MainContainer>
        <h3>Участник не найден</h3>
      </MainContainer>
    );
  }

  const InfoRow = ({
    label,
    value,
  }: {
    label: string;
    value: string | React.ReactNode;
  }) => (
    <div
      className="d-flex align-items-center py-2 border-bottom"
      style={{ minHeight: 40, borderColor: "#eee" }}
    >
      <div
        className="text-muted"
        style={{ minWidth: 200, fontSize: "0.95rem" }}
      >
        {label}
      </div>
      <div style={{ fontSize: "1rem", color: "#333" }}>{value}</div>
    </div>
  );

  const confAmount = participant.conference_amount ?? participant.payment_amount ?? 0;
  const confStatus = participant.conference_status ?? (participant.paid ? "paid" : "unpaid");
  const hasBanquet = participant.banquet_amount != null && !Number.isNaN(Number(participant.banquet_amount));
  const hasLunch = participant.lunch_amount != null && !Number.isNaN(Number(participant.lunch_amount));

  return (
    <Container
      fluid
      className="d-flex flex-column p-4 bg-white"
      style={{ maxWidth: "100%", color: "#333" }}
    >
      {/* Header */}
      <Card className="mb-4 shadow-sm border-0" style={{ background: ACCENT }}>
        <Card.Body className="p-2 px-4">
          <div className="d-flex justify-content-between align-items-center">
            <Button
              variant="link"
              onClick={() => navigate("/")}
              className="text-light text-decoration-none p-0"
            >
              ← На главную
            </Button>
            <Button
              variant="outline-light"
              size="sm"
              onClick={() => setEditModal(true)}
            >
              Редактировать
            </Button>
          </div>
        </Card.Body>
      </Card>

      {/* Основная карточка — на всю ширину */}
      <Card className="mb-4 shadow-sm border-0">
        <Card.Body className="p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4 pb-3 border-bottom" style={{ borderColor: "#eee" }}>
            <div>
              <h2 className="mb-2" style={{ fontWeight: 600, color: ACCENT }}>
                {participant.user_name || "—"}
              </h2>
              <div className="text-muted" style={{ fontSize: "1rem" }}>
                {participant.user_phone ? formatPhoneDisplay(participant.user_phone) : "—"}
              </div>
              {participant.email && (
                <div className="text-muted mt-1" style={{ fontSize: "0.95rem" }}>
                  {participant.email}
                </div>
              )}
            </div>
            <div
              className="px-3 py-2 rounded"
              style={{
                border: `1px solid ${ACCENT}`,
                color: ACCENT,
                fontWeight: 500,
              }}
            >
              {confStatus === "paid" ? "Оплачено" : "Не оплачено"}
            </div>
          </div>

          <Row>
            <Col xs={12} lg={6} xl={4}>
              <h6 className="mb-3 text-muted" style={{ fontWeight: 600 }}>
                Основные данные
              </h6>
              <InfoRow
                label="Номер участника"
                value={participant.participant_number || "—"}
              />
              <InfoRow
                label="Возраст"
                value={
                  participant.birth_date
                    ? (() => {
                        const age = calculateAge(participant.birth_date);
                        return age !== null ? `${age} лет` : "—";
                      })()
                    : "—"
                }
              />
              <InfoRow label="Город" value={participant.city || "—"} />
              <InfoRow label="Церковь" value={participant.church || "—"} />
              <InfoRow
                label="Член церкви"
                value={participant.member_of_church === true ? "Да" : participant.member_of_church === false ? "Нет" : "—"}
              />
              <InfoRow
                label="Первый раз"
                value={participant.first_time ? "Да" : "Нет"}
              />
              <InfoRow
                label="Промокод"
                value={participant.promo_code || "—"}
              />
              <InfoRow
                label="Скидка"
                value={participant.promo_discount ? `${participant.promo_discount}` : "—"}
              />
            </Col>

            <Col xs={12} lg={6} xl={4}>
              <h6 className="mb-3 text-muted" style={{ fontWeight: 600 }}>
                Конференция
              </h6>
              <InfoRow
                label="Сумма"
                value={confAmount ? `${confAmount} ₽` : "—"}
              />
              <InfoRow
                label="Способ оплаты"
                value={formatPaymentMethod(participant.conference_payment_method)}
              />
              <InfoRow
                label="Статус"
                value={formatPaymentStatus(confStatus)}
              />

              <h6 className="mb-3 mt-4 text-muted" style={{ fontWeight: 600 }}>
                Банкет
              </h6>
              <InfoRow
                label="Сумма"
                value={hasBanquet ? `${Number(participant.banquet_amount)} ₽` : "—"}
              />
              <InfoRow
                label="Способ оплаты"
                value={formatPaymentMethod(participant.banquet_payment_method)}
              />
              <InfoRow
                label="Статус"
                value={formatPaymentStatus(participant.banquet_status)}
              />

              <h6 className="mb-3 mt-4 text-muted" style={{ fontWeight: 600 }}>
                Обеды
              </h6>
              <InfoRow
                label="Сумма"
                value={hasLunch ? `${Number(participant.lunch_amount)} ₽` : "—"}
              />
              <InfoRow
                label="Способ оплаты"
                value={formatPaymentMethod(participant.lunch_payment_method)}
              />
              <InfoRow
                label="Статус"
                value={formatPaymentStatus(participant.lunch_status)}
              />
            </Col>

            <Col xs={12} lg={6} xl={4}>
              <h6 className="mb-3 text-muted" style={{ fontWeight: 600 }}>
                Даты
              </h6>
              <InfoRow
                label="Дата оплаты"
                value={participant.payment_date ? getDateFormat(participant.payment_date) : "—"}
              />
              <InfoRow
                label="Дата письма"
                value={participant.letter_date ? getDateFormat(participant.letter_date) : "—"}
              />
              <InfoRow
                label="Дата входа"
                value={participant.enter_date ? getDateFormat(participant.enter_date) : "—"}
              />
              <InfoRow
                label="Создан"
                value={participant.created_at ? getDateFormat(participant.created_at) : "—"}
              />

              <h6 className="mb-3 mt-4 text-muted" style={{ fontWeight: 600 }}>
                Чек
              </h6>
              <InfoRow
                label="Файл чека"
                value={
                  participant.billFile ? (
                    <span className="d-flex align-items-center gap-2">
                      {participant.billFile}
                      <CheckIcon size={18} />
                    </span>
                  ) : (
                    <span className="d-flex align-items-center gap-2">
                      Нет <CloseIcon size={18} />
                    </span>
                  )
                }
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Чек и действия — одна строка на всю ширину */}
      <Row className="g-3">
        <Col xs={12} md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="mb-3" style={{ fontWeight: 600, color: ACCENT }}>
                Чек
              </h6>
              <Form.Group>
                <Form.Control
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </Form.Group>
              {participant.billFile && (
                <div className="mt-3">
                  <div className="text-muted small mb-2">{participant.billFile}</div>
                  <Button
                    variant="outline-dark"
                    size="sm"
                    onClick={handleDownloadBill}
                    disabled={uploading}
                    className="w-100"
                    style={{ borderColor: ACCENT, color: ACCENT }}
                  >
                    Скачать чек
                  </Button>
                </div>
              )}
              {uploading && (
                <div className="mt-2 text-center">
                  <Spinner size="sm" variant="secondary" />
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="mb-3" style={{ fontWeight: 600, color: ACCENT }}>
                Вход
              </h6>
              {!participant.enter_date ? (
                <Button
                  className="w-100"
                  variant="dark"
                  onClick={handleEnter}
                  style={{ backgroundColor: ACCENT, borderColor: ACCENT }}
                >
                  Записать вход
                </Button>
              ) : (
                <div>
                  <div className="d-flex align-items-center gap-2 text-muted mb-3">
                    <CheckIcon size={20} />
                    <span>Участник уже вошёл</span>
                  </div>
                  <Button
                    variant="outline-dark"
                    className="w-100"
                    onClick={handleCancelEnter}
                    style={{ borderColor: ACCENT, color: ACCENT }}
                  >
                    Отменить вход
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {participant && (
        <EditModal
          show={editModal}
          onHide={() => setEditModal(false)}
          participant={participant}
          onSubmit={handleUpdateParticipant}
        />
      )}
    </Container>
  );
};
