import {events} from "./events.js";

export function getEvents() {
    return events;
}

export function findEventById(events, id) {
    const numberId = Number(id)
    return events.find((event => event.id === numberId)) ?? null;
}

export function filterEventsByCity(events, city) {
    if (!city) return events;
    const normalizedCity = city.trim().toLowerCase();
    return events.filter(event => event.city.toLowerCase() === normalizedCity);
}

