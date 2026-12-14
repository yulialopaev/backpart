// проверяет и принимает http код
import type {HotelService} from "../services/HotelService.js";
import type {IncomingMessage, ServerResponse} from "node:http";
import {isReservationInput, isReservationStatusBody, parsePositiveId} from "../utils/validation.js";
import {isJsonContentType, readJsonBody, sendJson, sendServiceFailure} from "../utils/http.js";

export class ReservationController {
    constructor(private readonly hotelService: HotelService) {
    }

    getReservations(response: ServerResponse) {
        sendJson(response, 200, this.hotelService.getReservations());
    }

    getReservationById(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Reservation ID must be a positive integer"});
            return;
        }
        const reservation = this.hotelService.getReservationById(id);
        if (reservation === null) {
            sendJson(response, 404, {error: `Reservation with id ${id} not found`});
            return;
        }
        sendJson(response, 200, reservation);
    }

    async createReservation(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content - must be application/json"});
            return;
        }
        const body = await readJsonBody(request);
        if (!isReservationInput(body)) {
            sendJson(response, 400, {error: "Invalid data"});
            return;
        }
        const result = this.hotelService.createReservation(body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 201, {message: "Reservation created", value: result.value});
    }

    async updateReservation(request: IncomingMessage, response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid id"});
            return;
        }
        if(!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content - must be JSON"});
            return;
        }
        const body = await readJsonBody(request);
        if(!isReservationInput(body)) {
            sendJson(response, 400, {error: "Invalid reservation input"});
            return;
        }
        const result = this.hotelService.updateReservation(id, body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: "Reservation updated", value: result.value});
    }

    deleteReservation(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid id"});
            return;
        }
        const result = this.hotelService.deleteReservation(id);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: "Reservation deleted", value: result.value});
    }

    async changeStatus(request: IncomingMessage, response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid id"});
            return;
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content - must be JSON"});
            return;
        }
        const body = await readJsonBody(request);
        if (!isReservationStatusBody(body)) {
            sendJson(response, 400, {error: "Invalid status"});
            return;
        }
        const result = this.hotelService.changeReservationStatus(id, body.status);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, result.value);
    }
}