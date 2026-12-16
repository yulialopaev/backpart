import type {ServiceResult, TaskService} from "./TaskService.js";
import type {NewTaskInput, Task, TaskPatchInput} from "../model/task.js";
import {appEvents} from "../events.js";


// inMemoryTaskService - реализация контракта TaskService: хранит задачи в массиве
export class InMemoryTaskService implements TaskService {
    private readonly tasks: Task[] = [];

    private nextTaskId = 1;

    addTask(input: NewTaskInput): ServiceResult<Task> {
        const title = input.title.trim();

        const newTask: Task = {
            id: this.nextTaskId++,
            title,
            completed: false,
        }

        this.tasks.push(newTask);
        appEvents.emit("task:created", {...newTask});
        return {ok: true, value: {...newTask}};
    }

    updateTask(id: number, input: TaskPatchInput): ServiceResult<Task> {
        const task = this.tasks.find(task => task.id === id);
        if (!task) return {ok: false, reason: "not-found"};
        if (input.title !== undefined) {
            task.title = input.title.trim();
        }
        if (input.completed !== undefined) {
            task.completed = input.completed;
        }

        appEvents.emit("task:updated", {...task});
        return {ok: true, value: {...task}};
    }

    deleteTask(id: number): ServiceResult<Task> {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index < 0) return {ok: false, reason: "not-found"};

        const [task] = this.tasks.splice(index, 1);
        if (!task) return {ok: false, reason: "not-found"};

        appEvents.emit("task:deleted", {...task});
        return {ok: true, value: {...task}};
    }
}