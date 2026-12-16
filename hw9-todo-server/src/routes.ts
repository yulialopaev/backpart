import type {IncomingMessage, ServerResponse} from "node:http";
import type {TaskController} from "./controllers/TaskController.js";
import {InvalidJsonError, PayloadTooLargeError, sendJson, sendMethodNotAllowed} from "./utils/http.js";

// routes - маршрутизатор: смотрит на путь и метод, вызывает нужный метод контроллера, ловит все ошибки
export function createRequestHandler(taskController: TaskController) {
    return async (request: IncomingMessage, response: ServerResponse) => {
        const url = new URL(request.url ?? "/", "http://localhost");
        const method = request.method ?? "GET";
        const {pathname} = url;

        try {
            if (pathname !== "/api/tasks") {
                sendJson(response, 404, {error: "Not found"});
                return;
            }

            const rawId = url.searchParams.get("id");

            switch (method) {
                case "POST":
                    await taskController.addTask(request, response);
                    break;
                case "PATCH":
                    await taskController.updateTask(request, response, rawId);
                    break;
                case "DELETE":
                    taskController.deleteTask(response, rawId);
                    break;
                default:
                    sendMethodNotAllowed(response, ["POST", "PATCH", "DELETE"]);
            }
        } catch (error) {
            if (error instanceof PayloadTooLargeError) {
                sendJson(response, 413, {error: error.message});
                return;
            }
            if (error instanceof InvalidJsonError) {
                sendJson(response, 400, {error: error.message});
                return;
            }
            console.error("Unexpected request error", error);
            sendJson(response, 500, {error: "Internal server error"});
        }
    }
}