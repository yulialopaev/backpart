import {createServer} from "node:http"
import {getEvents, filterEventsByCity as cityFilter, findEventById} from "./eventService.js";

const port = 3002;

const server =
    createServer((request, response) => {

        const url = new URL(request.url, `http://127.0.0.1:${port}`);
        const allEvents = getEvents();

        if (url.pathname === '/') {
            response.writeHead(200, {'Content-Type': 'text/plain'});
            response.end('Server is running...');

            return
        }

        if (url.pathname === '/api/events') {
            const city = url.searchParams.get('city');
            const filteredByCityEvents = cityFilter(allEvents, city);
            response.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'});
            response.end(JSON.stringify(filteredByCityEvents))
            return;
        }

        if (url.pathname.startsWith('/api/events/')) {
            const parts = url.pathname.split('/');
            const id = parts[3];
            const eventById = findEventById(allEvents, id);
            response.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'});
            response.end(JSON.stringify(eventById));
            return;
        }

        response.writeHead(404, {'Content-Type': 'text/plain'});
        response.end('Page not found');
    })

server.listen(port, "127.0.0.1", () => {
    console.log("Server running on port: " + port);
});