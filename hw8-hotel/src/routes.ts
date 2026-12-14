import type {IncomingMessage, ServerResponse} from "node:http";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {InvalidJsonError, PayloadTooLargeError, sendJson, sendMethodNotAllowed} from "./utils/http.js";
import type {RoomController} from "./controllers/RoomController.js";
import type {GuestController} from "./controllers/GuestController.js";
import type {ReservationController} from "./controllers/ReservationController.js";

const ALLOWED_METHODS: Record<string, string[]> = {
    "/": ["GET"],
    "/client.js": ["GET"],
    "/styles.css": ["GET"],
    "/api/rooms": ["GET", "POST", "PUT", "DELETE"],
    "/api/rooms/availability": ["GET"],
    "/api/guests": ["GET", "POST", "PUT", "DELETE"],
    "/api/reservations": ["GET", "POST", "PUT", "DELETE", "PATCH"],
    // "/api/logs": ["GET"]
}

async function sendStaticFile(
    response: ServerResponse,
    publicDir: string,
    fileName: string,
    contentType: string,
): Promise<void> {
    try {
        const content = await readFile(join(publicDir, fileName));
        response.writeHead(200, {
            "Content-Type": contentType,
            "Content-Length": content.length,
        });
        response.end(content);
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            response.writeHead(404, {"Content-Type": "text/plain; charset=utf-8"});
            response.end("Not Found");
            return;
        }
        sendJson(response, 500, {error: "Could not read static file"});
    }
}

// метод для обработки GET путей -  все синхронные
async function handleKnownGetRoute(response: ServerResponse,
                                   url: URL,
                                   roomController: RoomController,
                                   guestController: GuestController,
                                   reservationController: ReservationController,
                                   // logger: Logger,
                                   publicDir: string,
) {
    const {pathname} = url;
    if (pathname === "/") {
        await sendStaticFile(response, publicDir, "index.html", "text/html; charset=utf-8");
        return;
    }
    if (pathname === "/client.js") {
        await sendStaticFile(response, publicDir, "client.js", "application/javascript; charset=utf-8");
        return;
    }
    if (pathname === "/styles.css") {
        await sendStaticFile(response, publicDir, "styles.css", "text/css; charset=utf-8");
        return;
    }
    if (pathname === "/api/rooms") {
        const rawId = url.searchParams.get("roomId");
        if (rawId === null) {
            roomController.getAllRooms(response);
        } else roomController.getById(response, rawId);
        return;
    }
    if (pathname === "/api/rooms/availability") {
        roomController.getAvailable(response, url.searchParams.get("checkIn"), url.searchParams.get("checkOut"))
        return;
    }

    if (pathname === "/api/guests") {
        const rawId = url.searchParams.get("guestId");
        if (rawId === null) {
            guestController.getGuests(response);
        } else guestController.getGuestById(response, rawId);
        return;
    }
    if (pathname === "/api/reservations") {
        const rawId = url.searchParams.get("reservationId");
        if(rawId === null) {
            reservationController.getReservations(response);
        } else reservationController.getReservationById(response, rawId);
        return;
    }
    // if (pathname === "/api/logs") {
    //
    // }

    sendJson(response, 404, {error: "Route not found"})
}

// Принимает запросы и готовит ответы
export function createRequestHandler(roomController: RoomController,
                                     guestController: GuestController,
                                     reservationController: ReservationController,
                                     // logger: Logger,
                                     publicDir: string) {
    return async (request: IncomingMessage, response: ServerResponse) => {
        const url = new URL(request.url ?? "/", "http://localhost");
        const method = request.method ?? "GET";
        const {pathname} = url;

        try {
            const allowedMethods = ALLOWED_METHODS[pathname];
            if (!allowedMethods) {
                sendJson(response, 404, {error: `Route not found ${method} ${pathname}`})
                return;
            }
            if (!allowedMethods.includes(method)) {
                sendMethodNotAllowed(response, allowedMethods);
                return;
            }
            if (method === "GET") {
                await handleKnownGetRoute(response, url, roomController, guestController, reservationController, publicDir);
                return;
            }
            const rawId =
                pathname === "/api/rooms" ? url.searchParams.get("roomId") :
                    pathname === "/api/guests" ? url.searchParams.get("guestId") :
                        url.searchParams.get("reservationId");

            if (pathname === "/api/rooms") {
                if (method === "POST") {
                    await roomController.create(request, response);
                } else if (method === "PUT") {
                    await roomController.update(request, response, rawId);
                } else roomController.delete(response, rawId);
            }

            if (pathname === "/api/guests") {
                if (method === "POST") {
                    await guestController.createGuest(request, response);
                } else if (method === "PUT") {
                    await guestController.updateGuest(request, response, rawId);
                } else guestController.deleteGuest(response, rawId);
            }

            if(pathname === "/api/reservations") {
                if (method === "POST") {
                    await reservationController.createReservation(request, response);
                } else if (method === "PUT") {
                    await reservationController.updateReservation(request, response, rawId);
                } else if (method === "PATCH") {
                    await reservationController.changeStatus(request, response, rawId);
                }
                else reservationController.deleteReservation(response, rawId);
            }
            // + reservations + guests
        } catch (error) {
            if (error instanceof PayloadTooLargeError) {
                sendJson(response, 413, {error: error.message});
                return
            }
            if (error instanceof InvalidJsonError) {
                sendJson(response, 400, {error: error.message});
                return;
            }
            console.error("Unexpected request error", error);
            sendJson(response, 500, {error: "Internal Server Error"});
        }
    }
}