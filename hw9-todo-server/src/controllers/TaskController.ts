import type {TaskService} from "../services/TaskService.js";
import type {IncomingMessage, ServerResponse} from "node:http";
import {isJsonContentType, readJsonBody, sendJson, sendServiceFailure} from "../utils/http.js";
import {isNewTaskInput, isTaskPatchInput, parsePositiveId} from "../utils/validation.js";


// TaskController - HTTP-слой: проверяет запрос, вызывает сервис, формирует ответ
export class TaskController {
    constructor(private readonly taskService: TaskService) {
    }

    async addTask(request: IncomingMessage, response: ServerResponse) {
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content type"});
            return;
        }
        const body = await readJsonBody(request);
        if (!isNewTaskInput(body)) {
            sendJson(response, 400, {error: "Invalid task input"});
            return;
        }
        const result = this.taskService.addTask(body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason)
            return;
        }
        sendJson(response, 201, {message: "Task created", value: result.value});
    }

    async updateTask(request: IncomingMessage, response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid task id"});
            return;
        }
        if (!isJsonContentType(request)) {
            sendJson(response, 415, {error: "Invalid content type"});
            return;
        }
        const body = await readJsonBody(request)
        if (!isTaskPatchInput(body)) {
            sendJson(response, 400, {error: "Invalid task input"});
            return;
        }
        const result = this.taskService.updateTask(id, body);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: "Task updated", value: result.value});
    }

    deleteTask(response: ServerResponse, rawId: string | null) {
        const id = parsePositiveId(rawId);
        if (id === null) {
            sendJson(response, 400, {error: "Invalid task id"});
            return;
        }
        const result = this.taskService.deleteTask(id);
        if (!result.ok) {
            sendServiceFailure(response, result.reason);
            return;
        }
        sendJson(response, 200, {message: "Task deleted", value: result.value});
    }
}