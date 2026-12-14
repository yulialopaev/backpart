import type {HotelService} from "../services/HotelService.js";
import type {IncomingMessage, ServerResponse} from "node:http";
import {isJsonContentType, readJsonBody, sendJson, sendServiceFailure} from "../utils/http.js";
import {isRoomInput, parseAvailabilityRange, parsePositiveId} from "../utils/validation.js";

export class RoomController {
    constructor(private readonly hotelService: HotelService) {
    }

    getAllRooms(response: ServerResponse) {
        sendJson(response, 200, this.hotelService.getRooms());
    }

    getById(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Room ID must be a positive integer"});
            return;
        }
        const room = this.hotelService.getRoomById(id);
        if (room === null) {
            sendJson(response, 404, {error: `Room with ID ${id} not found`});
            return;
        }
        sendJson(response, 200, room);
    }

    getAvailable(response: ServerResponse, checkIn: string | null, checkOut: string | null) {
        const range = parseAvailabilityRange(checkIn, checkOut);
        if (!range) {
            sendJson(response, 400, {error: `Invalid date`})
            return
        }
        sendJson(response, 200, this.hotelService.getAvailableRooms(range.checkIn, range.checkOut))
    }

    async create(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: `Invalid content - must be application JSON`})
            return;
        }
        const body = await readJsonBody(request)
        if (!isRoomInput(body)) {
            sendJson(response, 400, {error: `Invalid data`});
            return;
        }
        const result = this.hotelService.createRoom(body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 201, {message: `Room created`, value: result.value});
    }

    async update(request: IncomingMessage, response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: `Invalid ID`});
            return;
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: `Invalid content - must be application JSON`});
            return;
        }
        const body = await readJsonBody(request);
        if (!isRoomInput(body)) {
            sendJson(response, 400, {error: `Invalid data`});
            return;
        }
        const result = this.hotelService.updateRoom(id, body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: "Room updated", value: result.value});

    }

    delete(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: `Invalid ID`});
            return;
        }
        const result = this.hotelService.deleteRoom(id);
        if(!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: `Room deleted`, value: result.value});
    }

}