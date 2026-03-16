"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const body_parser_1 = __importDefault(require("body-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const express_fileupload_1 = __importDefault(require("express-fileupload"));
const fs_1 = __importDefault(require("fs"));
const https_1 = __importDefault(require("https"));
const path_1 = __importDefault(require("path"));
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const uuid_1 = require("uuid");
const Participant_1 = require("./entity/Participant");
const privateKey = fs_1.default.readFileSync("./cert/ssl_key.pem");
const certificate = fs_1.default.readFileSync("./cert/ssl_cert.pem");
const credentials = { key: privateKey, cert: certificate };
const app = (0, express_1.default)();
const port = process.env.PORT || 5050;
const secretToken = "746785a1-fdad-45cb-9f38-81e182e2c532";
const login = "adminyouth";
const password = "fs4ZTp";
app.use((0, cors_1.default)());
app.use(body_parser_1.default.urlencoded({
    limit: "10mb",
    extended: true,
    parameterLimit: 50000,
}));
app.use(body_parser_1.default.json({ limit: "10mb" }));
app.use((0, express_fileupload_1.default)({
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    createParentPath: true,
}));
// const AppDataSource = new DataSource({
//   type: "mysql",
//   port: 8889,
//   username: "root",
//   database: "youth",
//   entities: [Participant],
//   host: "localhost",
//   password: "root",
//   connectTimeout: 100000,
//   synchronize: true,
// });
const AppDataSource = new typeorm_1.DataSource({
    type: "sqlite",
    database: "database.sqlite",
    synchronize: true,
    logging: false,
    entities: [Participant_1.Participant],
});
AppDataSource.initialize()
    .then(async (connection) => {
    console.log("Соединение с базой данных установлено");
    const participantRepository = connection.getRepository(Participant_1.Participant);
    app.get("/test", async (req, res) => {
        res.json({
            success: true,
        });
    });
    app.post("/validate", async (req, res) => {
        res.json({
            success: secretToken === req.body.token,
        });
    });
    app.post("/auth", async (req, res) => {
        if (req.body.login === login && req.body.password === password) {
            res.json({
                success: true,
                token: secretToken,
            });
        }
        else {
            res.json({
                success: false,
            });
        }
    });
    app.get("/participants", async (req, res) => {
        const participants = await participantRepository.find();
        res.json({ participants: participants });
    });
    app.get("/participants/:id", async (req, res) => {
        const participant = await participantRepository.findOneBy({
            user_id: req.params.id,
        });
        if (participant === null) {
            res.status(404).json({ success: false });
            return;
        }
        res.json({
            participant: participant,
            success: true,
        });
    });
    app.post("/participants/create", async (req, res) => {
        // Генерируем номер участника
        const allParticipants = await participantRepository.find();
        const maxNumber = allParticipants.reduce((max, p) => {
            return Math.max(max, p.participant_number || 0);
        }, 0);
        const participantNumber = maxNumber + 1;
        const participant = participantRepository.create({
            user_id: (0, uuid_1.v4)(),
            user_name: req.body.user_name,
            first_time: req.body.first_time,
            user_phone: req.body.user_phone,
            birth_date: req.body.birth_date,
            city: req.body.city,
            church: req.body.church,
            member_of_church: req.body.member_of_church ?? null,
            email: req.body.email,
            paid: req.body.paid,
            payment_amount: req.body.payment_amount,
            enter_date: "",
            promo_code: req.body.promo_code,
            promo_discount: req.body.promo_discount,
            participant_number: participantNumber,
            created_at: new Date().toISOString(),
            conference_amount: req.body.conference_amount ?? req.body.payment_amount ?? 0,
            conference_payment_method: req.body.conference_payment_method ?? null,
            conference_status: req.body.conference_status ?? (req.body.paid ? "paid" : "unpaid"),
            banquet_amount: req.body.banquet_amount ?? null,
            banquet_payment_method: req.body.banquet_payment_method ?? null,
            banquet_status: req.body.banquet_status ?? null,
            lunch_amount: req.body.lunch_amount ?? null,
            lunch_payment_method: req.body.lunch_payment_method ?? null,
            lunch_status: req.body.lunch_status ?? null,
        });
        const response = await participantRepository.save(participant);
        res.json({ success: true, participant: response });
    });
    // {
    //   Name: 'ТЕСТИ',
    //   Surname: 'ТЕСТИ',
    //   Date: '08-11-2025',
    //   Pol: 'Мужской',
    //   Phone: '+7 (995) 045-11-49',
    //   Email: 'jimivom891@hh7f.com',
    //   'Сity': '123123',
    //   'Сhurch': '12412',
    //   First: 'Нет',
    //   Resettlement: 'Нет',
    //   'Сontact': 'Telegram',
    //   payment: '{
    //     "sys":"none",
    //     "systranid":"0",
    //     "orderid":"1487047237",
    //     "products":["Участие ЮС Байкал 2026=1000"],
    //     "promocode":"МХЛ50",
    //     "discountvalue":"50%",
    //     "discount":"500",
    //     "subtotal":"1000",
    //     "amount":"500"
    //   }',
    //   formid: 'form1510234761',
    //   formname: 'Cart'
    // }
    // ФИО
    // Дата рождения
    // Город
    // Церковь
    // Почта
    // Промокод
    // Скидка
    // Цена
    // Оплата - есть / нет
    // Чек - можно прикрепить pdf или фото
    // Дата оплаты - вписывается в ручную
    app.post("/tilda/participants/create", async (req, res) => {
        try {
            console.log(req.body);
            let paymentData = req.body.payment;
            // 🧩 Универсальный парсер: поддержка и строки, и объектов
            if (typeof paymentData === "string") {
                try {
                    // Если строка содержит HTML-коды кавычек — заменяем
                    paymentData = JSON.parse(paymentData.replace(/&quot;/g, '"'));
                }
                catch (err) {
                    console.warn("⚠️ Невозможно распарсить payment:", req.body.payment);
                    paymentData = {};
                }
            }
            else if (typeof paymentData !== "object" || paymentData === null) {
                paymentData = {};
            }
            const userName = `${req.body.Name || ""} ${req.body.Surname || ""}`.trim();
            const userPhone = req.body.Phone || "";
            // Проверяем, есть ли просроченная заявка с таким же именем и телефоном
            const existingParticipants = await participantRepository.find({
                where: [{ user_name: userName, user_phone: userPhone }],
            });
            let existingParticipant = null;
            if (existingParticipants.length > 0) {
                // Проверяем, есть ли просроченная заявка (не оплачена в течение 3 дней)
                for (const p of existingParticipants) {
                    if (!p.paid && !p.payment_date) {
                        const createdAt = p.created_at ? new Date(p.created_at) : null;
                        if (createdAt) {
                            const daysDiff = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
                            if (daysDiff > 3) {
                                existingParticipant = p;
                                break;
                            }
                        }
                        else {
                            // Если нет created_at, считаем просроченной
                            existingParticipant = p;
                            break;
                        }
                    }
                }
            }
            // Генерируем номер участника
            const allParticipants = await participantRepository.find();
            const maxNumber = allParticipants.reduce((max, p) => {
                return Math.max(max, p.participant_number || 0);
            }, 0);
            const participantNumber = maxNumber + 1;
            const totalAmount = Number(paymentData.amount) || 0;
            const products = Array.isArray(paymentData.products)
                ? paymentData.products
                : [];
            let conferenceAmount = totalAmount;
            let banquetAmount = null;
            let lunchAmount = null;
            if (products.length > 0) {
                conferenceAmount = 0;
                for (const item of products) {
                    const str = String(item).toLowerCase();
                    if (str.includes("банкет")) {
                        const match = String(item).match(/=(\d+)/);
                        banquetAmount = match ? Number(match[1]) : totalAmount / 3;
                    }
                    else if (str.includes("обед")) {
                        const match = String(item).match(/=(\d+)/);
                        lunchAmount = match ? Number(match[1]) : totalAmount / 3;
                    }
                    else {
                        const match = String(item).match(/=(\d+)/);
                        conferenceAmount += match ? Number(match[1]) : 0;
                    }
                }
                if (conferenceAmount === 0 &&
                    banquetAmount === null &&
                    lunchAmount === null) {
                    conferenceAmount = totalAmount;
                }
            }
            if (existingParticipant) {
                existingParticipant.user_name = userName;
                existingParticipant.first_time = req.body.First !== "Нет";
                existingParticipant.user_phone = userPhone;
                existingParticipant.birth_date = req.body.Date || "";
                existingParticipant.city = req.body.City || req.body["Сity"] || "";
                existingParticipant.church =
                    req.body.Church || req.body["Сhurch"] || "";
                existingParticipant.email = req.body.Email || "";
                existingParticipant.payment_amount = totalAmount;
                existingParticipant.promo_code = paymentData.promocode || "";
                existingParticipant.promo_discount =
                    Number(paymentData.discount) || 0;
                existingParticipant.paid = false;
                existingParticipant.payment_date = "";
                existingParticipant.created_at = new Date().toISOString();
                existingParticipant.conference_amount = conferenceAmount;
                existingParticipant.conference_payment_method = null;
                existingParticipant.conference_status = "unpaid";
                existingParticipant.banquet_amount = banquetAmount;
                existingParticipant.banquet_payment_method = null;
                existingParticipant.banquet_status =
                    banquetAmount != null ? "unpaid" : null;
                existingParticipant.lunch_amount = lunchAmount;
                existingParticipant.lunch_payment_method = null;
                existingParticipant.lunch_status =
                    lunchAmount != null ? "unpaid" : null;
                const response = await participantRepository.save(existingParticipant);
                res.json(response);
            }
            else {
                const participant = participantRepository.create({
                    user_id: (0, uuid_1.v4)(),
                    user_name: userName,
                    first_time: req.body.First !== "Нет",
                    user_phone: userPhone,
                    birth_date: req.body.Date || "",
                    paid: false,
                    city: req.body.City || req.body["City"] || req.body["Сity"] || "",
                    church: req.body.Church || req.body["Church"] || req.body["Сhurch"] || "",
                    email: req.body.Email || "",
                    payment_amount: totalAmount,
                    enter_date: "",
                    promo_code: paymentData.promocode || "",
                    promo_discount: Number(paymentData.discount) || 0,
                    participant_number: participantNumber,
                    created_at: new Date().toISOString(),
                    conference_amount: conferenceAmount,
                    conference_payment_method: null,
                    conference_status: "unpaid",
                    banquet_amount: banquetAmount,
                    banquet_payment_method: null,
                    banquet_status: banquetAmount != null ? "unpaid" : null,
                    lunch_amount: lunchAmount,
                    lunch_payment_method: null,
                    lunch_status: lunchAmount != null ? "unpaid" : null,
                });
                const response = await participantRepository.save(participant);
                res.json(response);
            }
        }
        catch (error) {
            console.error("❌ Ошибка при создании участника:", error);
            res.status(500).json({
                message: "Ошибка при создании участника",
                error: error.message,
            });
        }
    });
    app.put("/participants/update/:id", async (req, res) => {
        const { paid, user_name, user_phone, birth_date, first_time, token, city, church, email, payment_amount, promo_code, promo_discount, payment_date, letter_date, member_of_church, conference_amount, conference_payment_method, conference_status, banquet_amount, banquet_payment_method, banquet_status, lunch_amount, lunch_payment_method, lunch_status, } = req.body;
        if (token !== secretToken) {
            res.status(401).json({ message: "Нет прав на редактирование" });
            return;
        }
        try {
            const participant = await participantRepository.findOne({
                where: { user_id: req.params.id },
            });
            if (!participant) {
                res.status(404).json({ message: "Пользователь не найдена" });
                return;
            }
            participant.paid = paid;
            participant.user_name = user_name;
            participant.user_phone = user_phone;
            participant.birth_date = birth_date;
            participant.first_time = first_time;
            participant.city = city;
            participant.church = church;
            participant.email = email;
            participant.payment_amount = payment_amount;
            participant.promo_code = promo_code;
            participant.promo_discount = promo_discount;
            if (payment_date !== undefined) {
                participant.payment_date = payment_date;
            }
            if (letter_date !== undefined) {
                participant.letter_date = letter_date;
            }
            if (member_of_church !== undefined)
                participant.member_of_church = member_of_church;
            if (conference_amount !== undefined)
                participant.conference_amount = conference_amount;
            if (conference_payment_method !== undefined)
                participant.conference_payment_method = conference_payment_method;
            if (conference_status !== undefined)
                participant.conference_status = conference_status;
            if (banquet_amount !== undefined)
                participant.banquet_amount = banquet_amount;
            if (banquet_payment_method !== undefined)
                participant.banquet_payment_method = banquet_payment_method;
            if (banquet_status !== undefined)
                participant.banquet_status = banquet_status;
            if (lunch_amount !== undefined)
                participant.lunch_amount = lunch_amount;
            if (lunch_payment_method !== undefined)
                participant.lunch_payment_method = lunch_payment_method;
            if (lunch_status !== undefined)
                participant.lunch_status = lunch_status;
            const updatedUser = await participantRepository.save(participant);
            res.status(200).json(updatedUser);
        }
        catch (error) {
            console.error("Ошибка при обновлении группы:", error);
            res
                .status(500)
                .json({ message: "Ошибка при обновлении группы", error });
        }
    });
    app.put("/participants/admit/:id", async (req, res) => {
        const { datetime, token } = req.body;
        if (token !== secretToken) {
            res.status(401).json({ message: "Нет прав на редактирование" });
            return;
        }
        try {
            const participant = await participantRepository.findOne({
                where: { user_id: req.params.id },
            });
            if (!participant) {
                res.status(404).json({ message: "Пользователь не найдена" });
                return;
            }
            participant.enter_date = datetime;
            const updatedUser = await participantRepository.save(participant);
            res.status(200).json(updatedUser);
        }
        catch (error) {
            console.error("Ошибка при обновлении группы:", error);
            res
                .status(500)
                .json({ message: "Ошибка при обновлении группы", error });
        }
    });
    app.delete("/participants/delete/:id", async (req, res) => {
        const { token } = req.body;
        if (token !== secretToken) {
            res.status(401).json({ message: "Нет прав на удаление" });
            return;
        }
        try {
            const participant = await participantRepository.findOne({
                where: { user_id: req.params.id },
            });
            if (!participant) {
                res.status(404).json({ message: "Пользователь не найден" });
                return;
            }
            await participantRepository.remove(participant);
            res.status(200).json({ success: true, message: "Пользователь удален" });
        }
        catch (error) {
            console.error("Ошибка при удалении пользователя:", error);
            res
                .status(500)
                .json({ message: "Ошибка при удалении пользователя", error });
        }
    });
    app.post("/participants/upload-bill/:id", async (req, res) => {
        const { token } = req.body;
        const { id } = req.params;
        if (token !== secretToken) {
            res.status(401).json({ message: "Нет прав на загрузку чека" });
            return;
        }
        try {
            const participant = await participantRepository.findOne({
                where: { user_id: id },
            });
            if (!participant) {
                res.status(404).json({ message: "Пользователь не найден" });
                return;
            }
            // проверяем, пришёл ли файл
            if (!req.files || !req.files.bill) {
                res.status(400).json({ message: "Файл не загружен" });
                return;
            }
            // Получаем файл
            const bill = req.files.bill;
            // Генерируем уникальное имя файла, например, по user_id и дате
            const fileExt = bill.name.split(".").pop();
            const fileName = `bill_${id}_${Date.now()}.${fileExt}`;
            const billsDir = path_1.default.join(__dirname, "..", "bills");
            const filePath = path_1.default.join(billsDir, fileName);
            // создаём директорию, если её нет
            if (!fs_1.default.existsSync(billsDir)) {
                fs_1.default.mkdirSync(billsDir, { recursive: true });
            }
            // Удаляем старый файл, если он существует
            if (participant.billFile) {
                const oldFilePath = path_1.default.join(billsDir, participant.billFile);
                if (fs_1.default.existsSync(oldFilePath)) {
                    fs_1.default.unlinkSync(oldFilePath);
                }
            }
            // Сохраняем файл на диск
            await bill.mv(filePath);
            // Обновляем название файла в базе
            participant.billFile = fileName;
            await participantRepository.save(participant);
            res
                .status(200)
                .json({ success: true, message: "Чек загружен", fileName });
        }
        catch (error) {
            console.error("Ошибка при загрузке чека:", error);
            res.status(500).json({ message: "Ошибка при загрузке чека", error });
        }
    });
    app.get("/participants/download-bill/:id", async (req, res) => {
        const { id } = req.params;
        const { token } = req.query;
        if (token !== secretToken) {
            res.status(401).json({ message: "Нет прав на скачивание чека" });
            return;
        }
        try {
            const participant = await participantRepository.findOne({
                where: { user_id: id },
            });
            if (!participant) {
                res.status(404).json({ message: "Пользователь не найден" });
                return;
            }
            if (!participant.billFile) {
                res.status(404).json({ message: "Чек не найден" });
                return;
            }
            const billsDir = path_1.default.join(__dirname, "..", "bills");
            const filePath = path_1.default.join(billsDir, participant.billFile);
            if (!fs_1.default.existsSync(filePath)) {
                res.status(404).json({ message: "Файл чека не найден на сервере" });
                return;
            }
            res.download(filePath, participant.billFile, (err) => {
                if (err) {
                    console.error("Ошибка при скачивании чека:", err);
                    res.status(500).json({ message: "Ошибка при скачивании чека" });
                }
            });
        }
        catch (error) {
            console.error("Ошибка при скачивании чека:", error);
            res.status(500).json({ message: "Ошибка при скачивании чека", error });
        }
    });
    // app.listen(port, () => {
    //   console.log(`Сервер запущен на порту ${port}`);
    // });
    // app.listen(port, () => console.log(`http on ${port}`));
    const httpsServer = https_1.default.createServer(credentials, app);
    httpsServer.listen(port, () => console.log(`https on ${port}`));
})
    .catch((err) => {
    console.error("Error during Data Source initialization", err);
});
