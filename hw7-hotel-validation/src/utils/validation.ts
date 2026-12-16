// isRecord
// hasOnlyKeys - способ проверить, что объект содержит только указанные ключи
// isGuestInput
// isRoomInput
// isReservationInput
// isDateOnly (регулярное выражение для проверки, что строка представляет собой дату в формате YYYY-MM-DD)
// isReservationStatusBody
// parseAvailabilityRange(checkIn, checkOut) - проверка, что checkIn всегда меньше checkOut
// parsePositiveId

import type {GuestInput} from "../model/hotel.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isGuestInput(input: unknown): input is GuestInput {
    if (!isRecord(input)) return false;

    const item = input as Record<string, unknown>;
    return (
        typeof item.fullName === "string" &&
        typeof item.email === "string" &&
        typeof item.phoneNumber === "string"
    )
}

