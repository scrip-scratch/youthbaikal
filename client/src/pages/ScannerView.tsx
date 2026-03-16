import { useCallback, useEffect, useState } from "react";
import { Card, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { serverApi } from "../api/ServerApi";
import { Participant } from "./Main";

export const ScannerView = () => {
  const { userId } = useParams();
  const [pending, setPending] = useState(true);
  const [participant, setParticipant] = useState<Participant | null>(null);

  const fetchParticipant = useCallback(async () => {
    if (!userId) return;
    setPending(true);
    const response = await serverApi.getSingleParticipant(userId);
    if (response && response.status === 200) {
      setParticipant(response.data.participant);
    } else {
      setParticipant(null);
    }
    setPending(false);
  }, [userId]);

  useEffect(() => {
    fetchParticipant();
  }, [fetchParticipant]);

  if (pending) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-white w-100">
        <Spinner />
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="py-5 text-center bg-white min-vh-100 w-100">
        <Card className="shadow-sm border-0">
          <Card.Body className="p-4">
            <h4 className="text-dark">Участник не найден</h4>
          </Card.Body>
        </Card>
      </div>
    );
  }

  const confStatus = participant.conference_status ?? (participant.paid ? "paid" : "unpaid");
  const banquetLabel =
    participant.banquet_amount != null && !Number.isNaN(Number(participant.banquet_amount))
      ? participant.banquet_status === "paid"
        ? "Оплачено"
        : "Не оплачено"
      : "Не заказан";
  const lunchLabel =
    participant.lunch_amount != null && !Number.isNaN(Number(participant.lunch_amount))
      ? participant.lunch_status === "paid"
        ? "Оплачено"
        : "Не оплачено"
      : "Не заказан";

  return (
    <div className="py-4 px-3 bg-white min-vh-100 w-100">
      <Card className="shadow-sm border-0 mb-3">
        <Card.Body className="p-4">
          <h2 className="mb-2 fw-bold" style={{ color: "#050E25", fontSize: "1.5rem" }}>
            {participant.user_name || "—"}
          </h2>
          <div className="text-muted mb-1">Церковь</div>
          <div className="mb-3" style={{ fontSize: "1.1rem" }}>
            {participant.church || "—"}
          </div>
          <div className="text-muted mb-1">Телефон</div>
          <div style={{ fontSize: "1.1rem" }}>{participant.user_phone || "—"}</div>
        </Card.Body>
      </Card>

      <Card className="shadow-sm border-0 mb-3">
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">Конференция</span>
            <span
              className="fw-bold px-3 py-2 rounded"
              style={{
                fontSize: "1.25rem",
                background: confStatus === "paid" ? "#d4edda" : "#f8d7da",
                color: confStatus === "paid" ? "#155724" : "#721c24",
              }}
            >
              {confStatus === "paid" ? "Оплачено" : "Не оплачено"}
            </span>
          </div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">Банкет</span>
            <span
              className="fw-bold px-3 py-2 rounded"
              style={{
                fontSize: "1.25rem",
                background: banquetLabel === "Не заказан" ? "#e9ecef" : banquetLabel === "Оплачено" ? "#d4edda" : "#f8d7da",
                color: banquetLabel === "Не заказан" ? "#6c757d" : banquetLabel === "Оплачено" ? "#155724" : "#721c24",
              }}
            >
              {banquetLabel}
            </span>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted">Обед</span>
            <span
              className="fw-bold px-3 py-2 rounded"
              style={{
                fontSize: "1.25rem",
                background: lunchLabel === "Не заказан" ? "#e9ecef" : lunchLabel === "Оплачено" ? "#d4edda" : "#f8d7da",
                color: lunchLabel === "Не заказан" ? "#6c757d" : lunchLabel === "Оплачено" ? "#155724" : "#721c24",
              }}
            >
              {lunchLabel}
            </span>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};
