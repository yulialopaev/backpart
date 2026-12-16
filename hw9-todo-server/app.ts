import {TaskController} from "./src/controllers/TaskController.js";
import {InMemoryTaskService} from "./src/services/InMemoryTaskService.js";
import {createRequestHandler} from "./src/routes.js";
import {createServer} from "node:http";

// app - точка входа: создаёт объекты, связывает их и запускает сервер
const HOST = "127.0.0.1";
const PORT = 3005;

const taskService = new InMemoryTaskService();
const taskController = new TaskController(taskService);

const requestHandler = createRequestHandler(taskController);

const server = createServer(requestHandler);
server.listen(PORT, HOST, () => {
    console.log("Task server is running at port " + PORT)})