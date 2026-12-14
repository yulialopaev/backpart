import type {HotelService, ServiceResult} from "../services/HotelService.js";
import type {Guest, GuestInput} from "../model/hotel.js";
import type {IncomingMessage, ServerResponse} from "node:http";
import {isJsonContentType, readJsonBody, sendJson, sendServiceFailure} from "../utils/http.js";
import {isGuestInput, parsePositiveId} from "../utils/validation.js";

export class GuestController {
    constructor(private readonly hotelService: HotelService) {
    }

    getGuests(response: ServerResponse) {
        sendJson(response, 200, this.hotelService.getGuests())
    }

    getGuestById(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Guest ID must be a positive integer"});
            return;
        }
        const guest = this.hotelService.getGuestById(id);
        if (guest === null) {
            sendJson(response, 404, {error: `Guest with ID ${id} not found`});
            return;
        }
        sendJson(response, 200, guest);
    }

    async createGuest(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content - must be application/json"});
            return;
        }
        const body = await readJsonBody(request);
        if (!isGuestInput(body)) {
            sendJson(response, 400, {error: "Invalid data"});
            return;
        }
        const result = this.hotelService.createGuest(body);
        if(!result.ok) {
            sendServiceFailure(response, result.reason);
            return
        }
        sendJson(response, 201, {message: `Guest created`, value: result.value});
    }

    async updateGuest(request: IncomingMessage, response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid guest ID"});
            return;
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content - must be application/json"});
            return;
        }
        const body = await readJsonBody(request);
        if (!isGuestInput(body)) {
            sendJson(response, 400, {error: "Invalid data"});
            return;
        }
        const result = this.hotelService.updateGuest(id, body);
        if(!result.ok) {
            sendServiceFailure(response, result.reason);
            return
        }
        sendJson(response, 200, {message: `Guest updated`, value: result.value});
    }

    deleteGuest(response:ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid guest ID"});
            return;
        }
        const result = this.hotelService.deleteGuest(id);
        if(!result.ok) {
            sendServiceFailure(response, result.reason);
            return
        }
        sendJson(response, 200, {message: `Guest deleted`, value: result.value});
    }
}