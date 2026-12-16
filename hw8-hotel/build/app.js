// Здесь собираем аппликацию
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { InMemoryHotelService } from "./src/services/InMemoryHotelService.js";
import { RoomController } from "./src/controllers/RoomController.js";
import { createRequestHandler } from "./src/routes.js";
import { createServer } from "node:http";
import { GuestController } from "./src/controllers/GuestController.js";
import { ReservationController } from "./src/controllers/ReservationController.js";
const HOST = "127.0.0.1";
const PORT = 3010;
// будет искать в корне проекта
const BUILD_DIR = dirname(fileURLToPath(import.meta.url));
// поднимаемся на уровень выше
const PROJECT_DIR = resolve(BUILD_DIR, "..");
const PUBLIC_DIR = join(PROJECT_DIR, "public");
// const logger = new Logger();
const hotelService = new InMemoryHotelService();
const roomController = new RoomController(hotelService);
const guestController = new GuestController(hotelService);
const reservationController = new ReservationController(hotelService);
const requestHandler = createRequestHandler(roomController, guestController, reservationController, 
// logger,
PUBLIC_DIR);
const server = createServer(requestHandler);
server.listen(PORT, HOST, () => { console.log(`hotel server is running at http://${HOST}:${PORT}`); });
//# sourceMappingURL=app.js.map