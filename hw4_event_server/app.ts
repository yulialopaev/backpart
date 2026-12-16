import type {IncomingMessage, ServerResponse} from "node:http";
import {Buffer} from "node:buffer";
import {addUser, deleteUser, getAllUsers, type User} from "./src/model/users.js";
import {appEvents} from "./src/events.js";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";

const MAX_BODY_BYTES = 1_000_000;

function sendJson(response: ServerResponse, statusCode: number, data: unknown) {
    response.writeHead(statusCode, {'Content-Type': 'application/json;charset=UTF-8'});
    response.end(JSON.stringify(data));
}

class PayloadTooLargeError extends Error {

}

function readJsonBody(request: IncomingMessage): Promise<unknown> {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let bodyIsTooLarge = false;
        request.on('data', (chunk: Buffer) => {
            totalBytes += chunk.length;
            if (totalBytes > MAX_BODY_BYTES) {
                bodyIsTooLarge = true;
                return;
            }
            chunks.push(chunk);
        })
        request.on('end', () => {
            if (bodyIsTooLarge) {
                reject(new PayloadTooLargeError("Request body is too large"));
                return;
            }
            try {
                const body = Buffer.concat(chunks).toString('utf8');
                resolve(JSON.parse(body) as unknown);
            } catch {
                reject(new Error("Request body must contains valid JSON"));
            }
        });
        request.on('error', reject);
    })

}

function isUser(value: unknown): value is User {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const candidate = value as Record<string, unknown>;
    return typeof candidate.id === 'number' && Number.isInteger(candidate.id) &&
        candidate.id > 0 &&
        typeof candidate.username === 'string' &&
        candidate.username.trim() !== "";

}

appEvents.on("user:created", (user: User) => {
    console.log(`Created user ${user.username} with id ${user.id}`);
})

const server =
    createServer(async (req, res) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const routeKey = `${req.method} ${url.pathname}`;

        try {
            if (routeKey === "GET /") {
                const html = await readFile("./public/index.html");
                res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
                res.end(html);
                return;
            }

            if (routeKey === "GET /client.js") {
                const jsFile = await readFile("./public/client.js");
                res.writeHead(200, {'Content-Type': 'application/javascript; charset=utf-8'});
                res.end(jsFile);
                return;
            }

            if (routeKey === "GET /api/hello") {
                const name = url.searchParams.get("name") ?? "guest";
                sendJson(res, 200, {message: `Hello ${name}!`});
                return;
            }
            if (routeKey === "GET /api/time") {
                sendJson(res, 200, {time: new Date().toISOString()});
                return;
            }
            if (routeKey === "GET /api/users") {
                sendJson(res, 200, getAllUsers());
                return;
            }

            if (routeKey === "POST /api/users") {
                const user = await readJsonBody(req);
                if (isUser(user)) {
                    const isAdded = addUser(user);
                    if (isAdded) {
                        sendJson(res, 201, {message: "User added successfully", user: user});
                    } else {
                        sendJson(res, 409, {error: "User is already added"});
                    }
                } else {
                    sendJson(res, 400, {error: "Invalid user data"});
                }
                return;
            }

            if (req.method === "DELETE" && url.pathname.startsWith("/api/users/")) {
                const parts = url.pathname.split('/');
                const id = parts[parts.length - 1];

                if (!(Number.isInteger(Number(id)) && (Number(id) > 0))) {
                    sendJson(res, 400, {error: "Invalid user id"});
                    return;
                }
                const isDeleted = deleteUser(Number(id));
                if (!isDeleted) {
                    sendJson(res, 404, {error: "User not found"});
                    return;
                }
                sendJson(res, 200, {message: "User deleted successfully"})
                return;
            }

            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('Page Not Found');

        } catch (e) {
            res.writeHead(500, {'Content-Type': 'text/plain'});
            res.end('Internal Server Error');
            console.error(e);

        }
    })
const PORT = 3030
server.listen(PORT, "127.0.0.1", () => {
    console.log(`Server is running at http://127.0.0.1:${PORT}`);
});