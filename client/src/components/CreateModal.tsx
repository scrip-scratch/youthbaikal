import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import Modal from "react-bootstrap/Modal";
import { CreateParticipantDto, PaymentMethod, PaymentStatus } from "../api/ServerApi";

export default function CreateModal(props: {
  show: boolean;
  onHide: () => void;
  onSubmit: (dto: CreateParticipantDto) => void;
}) {
  const [firstTime, setFirstTime] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");
  const [usernameError, setUsernameError] = useState<boolean>(false);
  const [phone, setPhone] = useState<string>("");
  const [phoneError, setPhoneError] = useState<boolean>(false);
  const [city, setCity] = useState<string>("");
  const [church, setChurch] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [memberOfChurch, setMemberOfChurch] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>("");
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paid, setPaid] = useState<boolean>(false);

  const [conferenceAmount, setConferenceAmount] = useState<number>(0);
  const [conferenceMethod, setConferenceMethod] = useState<string>("");
  const [conferenceStatus, setConferenceStatus] = useState<string>("unpaid");
  const [banquetAmount, setBanquetAmount] = useState<string>("");
  const [banquetMethod, setBanquetMethod] = useState<string>("");
  const [banquetStatus, setBanquetStatus] = useState<string>("");
  const [lunchAmount, setLunchAmount] = useState<string>("");
  const [lunchMethod, setLunchMethod] = useState<string>("");
  const [lunchStatus, setLunchStatus] = useState<string>("");

  const handleSubmit = () => {
    if (!username.trim()) {
      setUsernameError(true);
      return;
    }
    if (!phone.trim()) {
      setPhoneError(true);
      return;
    }
    props.onHide();
    props.onSubmit({
      user_name: username.trim(),
      user_phone: phone.trim(),
      first_time: firstTime,
      paid,
      city,
      church,
      email,
      promo_code: promoCode,
      promo_discount: promoDiscount,
      payment_amount: isNaN(paymentAmount) ? 0 : paymentAmount,
      member_of_church: memberOfChurch,
      conference_amount: conferenceAmount || paymentAmount || 0,
      conference_payment_method: (conferenceMethod || undefined) as PaymentMethod | undefined,
      conference_status: (conferenceStatus || (paid ? "paid" : "unpaid")) as PaymentStatus,
      banquet_amount: banquetAmount.trim() === "" ? null : (Number(banquetAmount) || null),
      banquet_payment_method: (banquetMethod || undefined) as PaymentMethod | undefined,
      banquet_status: (banquetStatus || undefined) as PaymentStatus | null,
      lunch_amount: lunchAmount.trim() === "" ? null : (Number(lunchAmount) || null),
      lunch_payment_method: (lunchMethod || undefined) as PaymentMethod | undefined,
      lunch_status: (lunchStatus || undefined) as PaymentStatus | null,
    });
  };

  useEffect(() => {
    if (!props.show) return;
    setFirstTime(false);
    setUsername("");
    setPhone("");
    setCity("");
    setChurch("");
    setEmail("");
    setMemberOfChurch(false);
    setPromoCode("");
    setPromoDiscount(0);
    setPaymentAmount(0);
    setPaid(false);
    setConferenceAmount(0);
    setConferenceMethod("");
    setConferenceStatus("unpaid");
    setBanquetAmount("");
    setBanquetMethod("");
    setBanquetStatus("");
    setLunchAmount("");
    setLunchMethod("");
    setLunchStatus("");
    setUsernameError(false);
    setPhoneError(false);
  }, [props.show]);

  return (
    <Modal centered show={props.show} onHide={props.onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Добавить участника</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <h6 className="text-muted mb-2">Идентификация</h6>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">ФИО</Form.Label>
            <Form.Control value={username} onChange={(e) => { setUsername(e.target.value); setUsernameError(false); }} isInvalid={usernameError} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Церковь</Form.Label>
            <Form.Control value={church} onChange={(e) => setChurch(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check type="checkbox" label="Член церкви" checked={memberOfChurch} onChange={(e) => setMemberOfChurch(e.target.checked)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Контактный телефон</Form.Label>
            <Form.Control value={phone} onChange={(e) => { setPhone(e.target.value); setPhoneError(false); }} isInvalid={phoneError} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Город</Form.Label>
            <Form.Control value={city} onChange={(e) => setCity(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Почта</Form.Label>
            <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} />
          </Form.Group>

          <h6 className="text-muted mt-4 mb-2">Оплата — Конференция</h6>
          <div className="row g-2">
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Сумма</Form.Label>
              <Form.Control type="number" value={conferenceAmount || ""} onChange={(e) => setConferenceAmount(Number(e.target.value) || 0)} />
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Способ расчёта</Form.Label>
              <Form.Select value={conferenceMethod} onChange={(e) => setConferenceMethod(e.target.value)}>
                <option value="">Пусто</option>
                <option value="cash">Наличные</option>
                <option value="card">Безнал</option>
              </Form.Select>
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Статус</Form.Label>
              <Form.Select value={conferenceStatus} onChange={(e) => setConferenceStatus(e.target.value)}>
                <option value="paid">Оплачено</option>
                <option value="unpaid">Не оплачено</option>
              </Form.Select>
            </div>
          </div>

          <h6 className="text-muted mt-4 mb-2">Оплата — Банкет (необязательно)</h6>
          <div className="row g-2">
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Сумма</Form.Label>
              <Form.Control type="number" placeholder="—" value={banquetAmount} onChange={(e) => setBanquetAmount(e.target.value)} />
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Способ расчёта</Form.Label>
              <Form.Select value={banquetMethod} onChange={(e) => setBanquetMethod(e.target.value)}>
                <option value="">Пусто</option>
                <option value="cash">Наличные</option>
                <option value="card">Безнал</option>
              </Form.Select>
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Статус</Form.Label>
              <Form.Select value={banquetStatus} onChange={(e) => setBanquetStatus(e.target.value)}>
                <option value="">Пусто</option>
                <option value="paid">Оплачено</option>
                <option value="unpaid">Не оплачено</option>
              </Form.Select>
            </div>
          </div>

          <h6 className="text-muted mt-4 mb-2">Оплата — Обеды (необязательно)</h6>
          <div className="row g-2">
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Сумма</Form.Label>
              <Form.Control type="number" placeholder="—" value={lunchAmount} onChange={(e) => setLunchAmount(e.target.value)} />
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Способ расчёта</Form.Label>
              <Form.Select value={lunchMethod} onChange={(e) => setLunchMethod(e.target.value)}>
                <option value="">Пусто</option>
                <option value="cash">Наличные</option>
                <option value="card">Безнал</option>
              </Form.Select>
            </div>
            <div className="col-md-4">
              <Form.Label className="mb-0 small">Статус</Form.Label>
              <Form.Select value={lunchStatus} onChange={(e) => setLunchStatus(e.target.value)}>
                <option value="">Пусто</option>
                <option value="paid">Оплачено</option>
                <option value="unpaid">Не оплачено</option>
              </Form.Select>
            </div>
          </div>

          <hr className="my-3" />
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Промокод</Form.Label>
            <Form.Control value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">Скидка</Form.Label>
            <Form.Control type="number" value={promoDiscount} onChange={(e) => setPromoDiscount(Number(e.target.value) || 0)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="mb-0">К оплате (общее)</Form.Label>
            <Form.Control type="number" value={paymentAmount || ""} onChange={(e) => setPaymentAmount(Number(e.target.value) || 0)} />
          </Form.Group>
          <Form.Check label="Первый раз" checked={firstTime} onChange={() => setFirstTime(!firstTime)} />
          <Form.Check className="mt-2" label="Оплачено (общее)" checked={paid} onChange={() => setPaid(!paid)} />
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={handleSubmit}>Сохранить</Button>
      </Modal.Footer>
    </Modal>
  );
}
